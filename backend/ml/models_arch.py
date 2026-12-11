"""
Arsitektur Model Custom untuk PragmaLens ML (`backend/ml/models_arch.py`).

Ditaruh di modul terpisah agar `joblib.dump()` dan `joblib.load()` selalu stabil
baik saat dijalankan dari script ML maupun dari backend FastAPI.
"""

from __future__ import annotations

from typing import Iterable

import numpy as np
from sklearn.base import BaseEstimator, ClassifierMixin, clone

POLITE_CODES = (1, 2)
IMPOLITE_CODES = (3, 4, 5, 6, 7, 8, 9, 10, 11)


class TwoStagePolitenessClassifier(BaseEstimator, ClassifierMixin):
    """
    Klasifikator Hierarkis 2-Tahap:
      - Tahap 1 (stage1_clf): Memisahkan Kategori Utama -> Kesopanan (0) vs Ketidaksopanan (1)
      - Tahap 2A (polite_clf): Jika Kesopanan -> pilih [1: Kesopanan positif, 2: Kesopanan negatif]
      - Tahap 2B (impolite_clf): Jika Ketidaksopanan -> pilih [3..11]

    Probabilitas akhir dihitung secara probabilistik (Soft Routing):
        P(kode) = P(Kategori Utama) * P(Subkategori | Kategori Utama)
    sehingga tetap mulus di perbatasan dan kompatibel dengan `predict_proba()`.
    """

    def __init__(self, stage1_clf, polite_clf, impolite_clf) -> None:
        self.stage1_clf = stage1_clf
        self.polite_clf = polite_clf
        self.impolite_clf = impolite_clf

    def fit(self, X: Iterable[str], y: Iterable[int]):
        X_list = list(X)
        y_arr = np.asarray(list(y), dtype=int)

        # Label biner Tahap 1: 0 = Kesopanan (kode 1, 2), 1 = Ketidaksopanan (kode 3..11)
        y_main = np.where(np.isin(y_arr, POLITE_CODES), 0, 1)

        self.stage1_ = clone(self.stage1_clf)
        self.stage1_.fit(X_list, y_main)

        polite_mask = y_main == 0
        impolite_mask = y_main == 1

        X_polite = [x for x, m in zip(X_list, polite_mask) if m]
        y_polite = y_arr[polite_mask]
        self.polite_ = clone(self.polite_clf)
        self.polite_.fit(X_polite, y_polite)

        X_impolite = [x for x, m in zip(X_list, impolite_mask) if m]
        y_impolite = y_arr[impolite_mask]
        self.impolite_ = clone(self.impolite_clf)
        self.impolite_.fit(X_impolite, y_impolite)

        self.classes_ = np.sort(np.unique(y_arr))
        self._class_to_idx = {int(c): i for i, c in enumerate(self.classes_)}
        return self

    def predict_proba(self, X: Iterable[str]) -> np.ndarray:
        X_list = list(X)
        p_main = self.stage1_.predict_proba(X_list)  # shape (n, 2): [P(polite), P(impolite)]
        p_polite = self.polite_.predict_proba(X_list)
        p_impolite = self.impolite_.predict_proba(X_list)

        n = len(X_list)
        out = np.zeros((n, len(self.classes_)), dtype=np.float64)

        for local_i, code in enumerate(self.polite_.classes_):
            out_idx = self._class_to_idx[int(code)]
            out[:, out_idx] = p_main[:, 0] * p_polite[:, local_i]

        for local_i, code in enumerate(self.impolite_.classes_):
            out_idx = self._class_to_idx[int(code)]
            out[:, out_idx] = p_main[:, 1] * p_impolite[:, local_i]

        # Normalisasi agar jumlah probabilitas tepat 1.0
        row_sums = out.sum(axis=1, keepdims=True)
        row_sums[row_sums == 0] = 1.0
        return out / row_sums

    def predict(self, X: Iterable[str]) -> np.ndarray:
        probs = self.predict_proba(X)
        best_indices = np.argmax(probs, axis=1)
        return self.classes_[best_indices]

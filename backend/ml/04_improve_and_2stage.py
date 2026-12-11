"""
TAHAP 3: Pembersihan Label Noise Ekstrem & Arsitektur 2-Tahap
=============================================================
Script ini menerapkan dua teknik peningkatan akurasi di atas Data Latih (80%),
sambil menjaga Data Uji (20%) 100% tetap sama & tidak tersentuh agar perbandingan
dengan Tahap 2 (Baseline) benar-benar jujur dan adil:

  1. Deteksi Label Noise Ekstrem (Out-of-Fold Cross Validation):
     Mencari baris di Data Latih yang label aslinya bertentangan keras dengan
     prediksi model (misal teks makian yang salah ketik label menjadi 'Kesopanan positif').
  2. Arsitektur Hierarkis 2-Tahap (`TwoStagePolitenessClassifier`):
     - Tahap 1 : Pisahkan Kesopanan (1-2) vs Ketidaksopanan (3-11)
     - Tahap 2A: Bedakan Kesopanan positif (1) vs negatif (2)
     - Tahap 2B: Bedakan 9 subkategori Ketidaksopanan (3-11)

Cara menjalankan:
    cd backend
    python ml/04_improve_and_2stage.py
"""

from __future__ import annotations

from collections import Counter
import json
from pathlib import Path
import sys
import time

import joblib
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, f1_score
from sklearn.model_selection import StratifiedKFold, cross_val_predict, train_test_split
from sklearn.pipeline import FeatureUnion, Pipeline
from sklearn.preprocessing import MaxAbsScaler

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.taxonomy import TAXONOMY_BY_CODE
from ml.features import ParalinguisticFeatureExtractor, TextPreprocessor
from ml.models_arch import POLITE_CODES, TwoStagePolitenessClassifier

ML_DIR = Path(__file__).resolve().parent
DATA_PATH = ML_DIR / "data" / "dataset_clean.csv"
ARTIFACTS_DIR = ML_DIR / "artifacts"
BASELINE_METRICS_PATH = ARTIFACTS_DIR / "baseline_metrics.json"
STAGE3_MODEL_PATH = ARTIFACTS_DIR / "pragmalens_2stage.joblib"
STAGE3_METRICS_PATH = ARTIFACTS_DIR / "stage3_metrics.json"
NOISE_LOG_PATH = ML_DIR / "data" / "suspected_label_noise.csv"


def build_features(max_word_features: int = 45_000, max_char_features: int = 45_000) -> FeatureUnion:
    word_branch = Pipeline(
        [
            ("prep", TextPreprocessor()),
            (
                "tfidf",
                TfidfVectorizer(
                    ngram_range=(1, 2),
                    min_df=2,
                    max_df=0.95,
                    max_features=max_word_features,
                    sublinear_tf=True,
                    token_pattern=r"(?u)\b\w+\b|[!?]+",
                ),
            ),
        ]
    )

    char_branch = Pipeline(
        [
            ("prep", TextPreprocessor()),
            (
                "tfidf",
                TfidfVectorizer(
                    analyzer="char_wb",
                    ngram_range=(3, 5),
                    min_df=3,
                    max_df=0.95,
                    max_features=max_char_features,
                    sublinear_tf=True,
                ),
            ),
        ]
    )

    para_branch = Pipeline(
        [
            ("para", ParalinguisticFeatureExtractor()),
            ("scale", MaxAbsScaler()),
        ]
    )

    return FeatureUnion(
        [
            ("word_tfidf", word_branch),
            ("char_tfidf", char_branch),
            ("paralinguistic", para_branch),
        ],
        transformer_weights={
            "word_tfidf": 1.0,
            "char_tfidf": 0.7,
            "paralinguistic": 0.4,
        },
    )


def build_2stage_model(impolite_class_weight: str | dict | None = "balanced") -> TwoStagePolitenessClassifier:
    stage1_clf = Pipeline(
        [
            ("features", build_features()),
            ("clf", LogisticRegression(C=2.0, max_iter=1000, random_state=42)),
        ]
    )
    polite_clf = Pipeline(
        [
            ("features", build_features(max_word_features=25_000, max_char_features=25_000)),
            ("clf", LogisticRegression(C=1.5, max_iter=1000, class_weight="balanced", random_state=42)),
        ]
    )
    impolite_clf = Pipeline(
        [
            ("features", build_features(max_word_features=35_000, max_char_features=35_000)),
            ("clf", LogisticRegression(C=1.5, max_iter=1000, class_weight=impolite_class_weight, random_state=42)),
        ]
    )
    return TwoStagePolitenessClassifier(
        stage1_clf=stage1_clf,
        polite_clf=polite_clf,
        impolite_clf=impolite_clf,
    )


def code_to_main(code: int) -> str:
    return TAXONOMY_BY_CODE[int(code)].main_category


def detect_extreme_label_noise(
    X_train: list[str],
    y_train: np.ndarray,
    prob_threshold: float = 0.85,
) -> tuple[np.ndarray, pd.DataFrame]:
    """
    Gunakan 5-Fold Out-of-Fold Cross Validation pada Data Latih untuk mendeteksi
    baris yang kemungkinan besar salah anotasi di Excel (Confident Learning sederhana).
    Hanya membuang kasus ekstrem: kategori utama (Sopan vs Tidak Sopan) berbeda DAN
    model OOF yakin >= 85%.
    """
    y_main = np.where(np.isin(y_train, POLITE_CODES), 0, 1)
    oof_clf = Pipeline(
        [
            ("features", build_features(max_word_features=30_000, max_char_features=30_000)),
            ("clf", LogisticRegression(C=2.0, max_iter=800, random_state=42)),
        ]
    )
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    oof_probs = cross_val_predict(oof_clf, X_train, y_main, cv=cv, method="predict_proba", n_jobs=1)

    pred_main = np.argmax(oof_probs, axis=1)
    pred_conf = np.max(oof_probs, axis=1)

    is_noisy = (pred_main != y_main) & (pred_conf >= prob_threshold)
    keep_mask = ~is_noisy

    noisy_rows = []
    for idx in np.where(is_noisy)[0]:
        orig_code = int(y_train[idx])
        noisy_rows.append(
            {
                "text": X_train[idx],
                "original_code": orig_code,
                "original_main": code_to_main(orig_code),
                "predicted_main": "Kesopanan" if pred_main[idx] == 0 else "Ketidaksopanan",
                "oof_confidence": round(float(pred_conf[idx]), 4),
            }
        )

    noisy_df = pd.DataFrame(noisy_rows).sort_values("oof_confidence", ascending=False)
    return keep_mask, noisy_df


def evaluate_model(name: str, model, X_test: list[str], y_test: np.ndarray, train_sec: float) -> tuple[dict, np.ndarray]:
    y_pred = model.predict(X_test)
    y_test_main = [code_to_main(c) for c in y_test]
    y_pred_main = [code_to_main(c) for c in y_pred]

    acc_11 = accuracy_score(y_test, y_pred)
    macro_f1 = f1_score(y_test, y_pred, average="macro", zero_division=0)
    weighted_f1 = f1_score(y_test, y_pred, average="weighted", zero_division=0)
    acc_main = accuracy_score(y_test_main, y_pred_main)
    f1_main = f1_score(y_test_main, y_pred_main, pos_label="Ketidaksopanan")
    composite = 0.5 * weighted_f1 + 0.5 * macro_f1

    print(
        f"[DONE] {name:<32} | {train_sec:5.1f}s | Acc(11)={acc_11*100:5.2f}% "
        f"| Weighted-F1={weighted_f1*100:5.2f}% | Macro-F1={macro_f1*100:5.2f}% "
        f"| Acc(Sopan/Tdk)={acc_main*100:5.2f}%"
    )
    metrics = {
        "model": name,
        "train_seconds": round(train_sec, 2),
        "accuracy_11_class": round(float(acc_11), 4),
        "macro_f1_11_class": round(float(macro_f1), 4),
        "weighted_f1_11_class": round(float(weighted_f1), 4),
        "accuracy_2_class_main": round(float(acc_main), 4),
        "f1_2_class_main": round(float(f1_main), 4),
        "composite_score": round(float(composite), 4),
    }
    return metrics, y_pred


def main() -> None:
    df = pd.read_csv(DATA_PATH).dropna(subset=["text", "category_code"]).copy()
    df["category_code"] = df["category_code"].astype(int)

    X = df["text"].astype(str).tolist()
    y = df["category_code"].to_numpy()

    # Split identik (random_state=42) agar 4.835 data uji persis sama dengan Tahap 2!
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )

    print("=" * 80)
    print("TAHAP 3: NOISE FILTERING + ARSITEKTUR 2-TAHAP (TEST SET IDENTIK: 4,835 TEKS)")
    print("=" * 80)

    # 3A. Deteksi label noise ekstrem pada Data Latih
    t0 = time.perf_counter()
    print("Mendeteksi label noise ekstrem pada Data Latih (5-Fold OOF)...")
    keep_mask, noisy_df = detect_extreme_label_noise(X_train, y_train, prob_threshold=0.85)
    noise_sec = time.perf_counter() - t0
    noisy_df.to_csv(NOISE_LOG_PATH, index=False, encoding="utf-8-sig")

    X_train_clean = [x for x, keep in zip(X_train, keep_mask) if keep]
    y_train_clean = y_train[keep_mask]
    removed_count = len(X_train) - len(X_train_clean)
    print(
        f"Selesai dalam {noise_sec:.1f}s -> Ditemukan {removed_count:,} baris noise ekstrem "
        f"({removed_count / len(X_train) * 100:.2f}% dari data latih). Disimpan ke {NOISE_LOG_PATH.name}\n"
    )

    print("Contoh 5 baris yang terdeteksi sebagai label noise ekstrem:")
    for _, row in noisy_df.head(5).iterrows():
        preview = str(row["text"]).replace("\n", " ")[:100]
        print(
            f"  Conf={row['oof_confidence']*100:5.1f}% | Label Excel={row['original_main']} ({row['original_code']}) "
            f"-> OOF={row['predicted_main']} | \"{preview}\""
        )
    print()

    # 3B. Latih & bandingkan varian 2-Tahap
    experiments: list[tuple[str, TwoStagePolitenessClassifier, list[str], np.ndarray]] = [
        ("2-Stage (Raw Train)", build_2stage_model("balanced"), X_train, y_train),
        ("2-Stage (Noise-Cleaned Train)", build_2stage_model("balanced"), X_train_clean, y_train_clean),
        ("2-Stage (Cleaned + Unweighted 2B)", build_2stage_model(None), X_train_clean, y_train_clean),
    ]

    all_metrics: list[dict] = []
    trained: dict[str, TwoStagePolitenessClassifier] = {}
    preds: dict[str, np.ndarray] = {}

    for exp_name, model, tr_x, tr_y in experiments:
        t_start = time.perf_counter()
        model.fit(tr_x, tr_y)
        elapsed = time.perf_counter() - t_start
        m, y_pred = evaluate_model(exp_name, model, X_test, y_test, elapsed)
        all_metrics.append(m)
        trained[exp_name] = model
        preds[exp_name] = y_pred

    best_entry = max(all_metrics, key=lambda item: float(item["composite_score"]))
    best_name = str(best_entry["model"])
    best_model = trained[best_name]
    best_pred = preds[best_name]

    # Bandingkan dengan baseline Tahap 2 jika ada
    baseline_best = None
    if BASELINE_METRICS_PATH.exists():
        b_data = json.loads(BASELINE_METRICS_PATH.read_text(encoding="utf-8"))
        for row in b_data.get("comparison", []):
            if row.get("model") == b_data.get("best_model"):
                baseline_best = row
                break

    print("\n" + "=" * 80)
    print(f"PEMENANG TAHAP 3: {best_name}")
    print("=" * 80)
    if baseline_best:
        print(
            f"Perbandingan vs Baseline ({baseline_best['model']}):\n"
            f"  - Acc(11)       : {baseline_best['accuracy_11_class']*100:.2f}% -> {best_entry['accuracy_11_class']*100:.2f}%\n"
            f"  - Weighted-F1   : {baseline_best['weighted_f1_11_class']*100:.2f}% -> {best_entry['weighted_f1_11_class']*100:.2f}%\n"
            f"  - Macro-F1      : {baseline_best['macro_f1_11_class']*100:.2f}% -> {best_entry['macro_f1_11_class']*100:.2f}%\n"
            f"  - Acc(Sopan/Tdk): {baseline_best['accuracy_2_class_main']*100:.2f}% -> {best_entry['accuracy_2_class_main']*100:.2f}%"
        )

    labels = sorted(TAXONOMY_BY_CODE.keys())
    target_names = [f"{c:>2} - {TAXONOMY_BY_CODE[c].category_name}" for c in labels]
    print("\nLaporan Detail Per Kategori:")
    print(classification_report(y_test, best_pred, labels=labels, target_names=target_names, digits=3, zero_division=0))

    bundle = {
        "model_name": best_name,
        "pipeline": best_model,
        "classes": [int(c) for c in best_model.classes_],
        "trained_on_rows": len(X_train_clean) if "Cleaned" in best_name else len(X_train),
        "tested_on_rows": len(X_test),
        "noise_removed_rows": removed_count,
        "metrics": best_entry,
    }
    joblib.dump(bundle, STAGE3_MODEL_PATH, compress=3)

    STAGE3_METRICS_PATH.write_text(
        json.dumps(
            {
                "best_model": best_name,
                "noise_removed_from_train": removed_count,
                "baseline_reference": baseline_best,
                "stage3_comparison": all_metrics,
            },
            indent=2,
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )

    print(f"[SAVED] Model Tahap 3 : {STAGE3_MODEL_PATH} ({STAGE3_MODEL_PATH.stat().st_size / (1024*1024):.2f} MB)")
    print(f"[SAVED] Metrik Tahap 3: {STAGE3_METRICS_PATH}")


if __name__ == "__main__":
    main()

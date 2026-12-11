"""
TAHAP 2: Pelatihan Model Baseline (TF-IDF + Paralinguistik + Classifier) & Evaluasi
===================================================================================
Script ini melatih beberapa kandidat model Machine Learning klasik di atas
`backend/ml/data/dataset_clean.csv`, membandingkan performanya secara adil pada
20% Data Uji (yang belum pernah dilihat saat latihan), lalu:
  1. Menyimpan model terbaik ke `backend/ml/artifacts/pragmalens_baseline.joblib`
  2. Menyimpan laporan metrik ke `backend/ml/artifacts/baseline_metrics.json`
  3. Menampilkan Error Analysis (contoh kalimat yang salah ditebak) agar kita tahu
     cara meningkatkan akurasi di tahap berikutnya.

Cara menjalankan:
    cd backend
    python ml/02_train_baseline.py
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
from sklearn.calibration import CalibratedClassifierCV
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, f1_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import FeatureUnion, Pipeline
from sklearn.preprocessing import MaxAbsScaler
from sklearn.svm import LinearSVC

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.taxonomy import TAXONOMY_BY_CODE
from ml.features import ParalinguisticFeatureExtractor, TextPreprocessor

ML_DIR = Path(__file__).resolve().parent
DATA_PATH = ML_DIR / "data" / "dataset_clean.csv"
ARTIFACTS_DIR = ML_DIR / "artifacts"
MODEL_PATH = ARTIFACTS_DIR / "pragmalens_baseline.joblib"
METRICS_PATH = ARTIFACTS_DIR / "baseline_metrics.json"


def build_feature_union() -> FeatureUnion:
    """
    Gabungkan 3 sudut pandang fitur secara bersamaan:
      1. Word TF-IDF (1-2 kata): menangkap kata & frasa (mis. 'terima kasih', 'mohon maaf')
      2. Char TF-IDF (3-5 huruf): tahan typo & bahasa gaul (mis. 'bgt', 'bgttt', 'anjirrr')
      3. Paralinguistic features: menangkap CAPSLOCK, tanda seru, pemanjangan huruf, & emoji
    """
    word_branch = Pipeline(
        [
            ("prep", TextPreprocessor()),
            (
                "tfidf",
                TfidfVectorizer(
                    ngram_range=(1, 2),
                    min_df=2,
                    max_df=0.95,
                    max_features=45_000,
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
                    max_features=45_000,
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


def build_candidates() -> dict[str, Pipeline]:
    """Siapkan 3 kandidat model klasik untuk dibandingkan secara objektif."""
    return {
        "LogReg (Standard)": Pipeline(
            [
                ("features", build_feature_union()),
                (
                    "clf",
                    LogisticRegression(
                        C=2.0,
                        max_iter=1000,
                        random_state=42,
                    ),
                ),
            ]
        ),
        "LogReg (Balanced)": Pipeline(
            [
                ("features", build_feature_union()),
                (
                    "clf",
                    LogisticRegression(
                        C=1.5,
                        max_iter=1000,
                        class_weight="balanced",
                        random_state=42,
                    ),
                ),
            ]
        ),
        "LinearSVC (Calibrated)": Pipeline(
            [
                ("features", build_feature_union()),
                (
                    "clf",
                    CalibratedClassifierCV(
                        estimator=LinearSVC(C=0.6, random_state=42),
                        cv=3,
                        method="sigmoid",
                    ),
                ),
            ]
        ),
    }


def code_to_main(code: int) -> str:
    return TAXONOMY_BY_CODE[int(code)].main_category


def main() -> None:
    if not DATA_PATH.exists():
        raise FileNotFoundError(
            f"Dataset bersih belum ada di {DATA_PATH}. Jalankan dulu: python ml/01_explore_and_clean.py"
        )

    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
    df = pd.read_csv(DATA_PATH)
    df = df.dropna(subset=["text", "category_code"]).copy()
    df["category_code"] = df["category_code"].astype(int)

    X = df["text"].astype(str).tolist()
    y = df["category_code"].to_numpy()

    # Bagi 80% Latih dan 20% Uji secara STRATIFIED agar tiap kelas 1-11 punya proporsi seimbang
    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.20,
        random_state=42,
        stratify=y,
    )

    print("=" * 76)
    print("TAHAP 2: PELATIHAN & PERBANDINGAN MODEL BASELINE (11 KATEGORI)")
    print("=" * 76)
    print(f"Total data bersih : {len(df):,}")
    print(f"Data Latih (80%)  : {len(X_train):,}")
    print(f"Data Uji   (20%)  : {len(X_test):,}")
    print()

    candidates = build_candidates()
    results_summary: list[dict[str, object]] = []
    trained_models: dict[str, Pipeline] = {}
    predictions_by_model: dict[str, tuple[np.ndarray, np.ndarray]] = {}

    y_test_main = [code_to_main(c) for c in y_test]

    for name, pipeline in candidates.items():
        t0 = time.perf_counter()
        pipeline.fit(X_train, y_train)
        train_sec = time.perf_counter() - t0

        y_pred = pipeline.predict(X_test)
        y_proba = pipeline.predict_proba(X_test)
        y_pred_main = [code_to_main(c) for c in y_pred]

        acc_11 = accuracy_score(y_test, y_pred)
        macro_f1 = f1_score(y_test, y_pred, average="macro", zero_division=0)
        weighted_f1 = f1_score(y_test, y_pred, average="weighted", zero_division=0)
        acc_main = accuracy_score(y_test_main, y_pred_main)
        f1_main = f1_score(y_test_main, y_pred_main, pos_label="Ketidaksopanan")

        # Skor gabungan untuk memilih pemenang: seimbangkan akurasi & pemerataan kelas minoritas
        composite_score = 0.5 * weighted_f1 + 0.5 * macro_f1

        trained_models[name] = pipeline
        predictions_by_model[name] = (y_pred, y_proba)
        results_summary.append(
            {
                "model": name,
                "train_seconds": round(train_sec, 2),
                "accuracy_11_class": round(float(acc_11), 4),
                "macro_f1_11_class": round(float(macro_f1), 4),
                "weighted_f1_11_class": round(float(weighted_f1), 4),
                "accuracy_2_class_main": round(float(acc_main), 4),
                "f1_2_class_main": round(float(f1_main), 4),
                "composite_score": round(float(composite_score), 4),
            }
        )

        print(
            f"[DONE] {name:<23} | {train_sec:5.1f}s | Acc(11)={acc_11*100:5.2f}% "
            f"| Weighted-F1={weighted_f1*100:5.2f}% | Macro-F1={macro_f1*100:5.2f}% "
            f"| Acc(Sopan/Tdk)={acc_main*100:5.2f}%"
        )

    # Pilih kandidat terbaik berdasarkan Weighted-F1 & Macro-F1
    best_entry = max(results_summary, key=lambda item: float(item["composite_score"]))
    best_name = str(best_entry["model"])
    best_model = trained_models[best_name]
    best_pred, best_proba = predictions_by_model[best_name]

    print("\n" + "=" * 76)
    print(f"MODEL TERBAIK: {best_name}")
    print("=" * 76)

    labels = sorted(TAXONOMY_BY_CODE.keys())
    target_names = [f"{c:>2} - {TAXONOMY_BY_CODE[c].category_name}" for c in labels]
    report_text = classification_report(
        y_test,
        best_pred,
        labels=labels,
        target_names=target_names,
        digits=3,
        zero_division=0,
    )
    print(report_text)

    # Pasangan kategori yang paling sering tertukar (Top Confusions)
    confusion_pairs = Counter(
        (int(true_c), int(pred_c))
        for true_c, pred_c in zip(y_test, best_pred)
        if true_c != pred_c
    )
    print("Top 8 Pasangan Kategori yang Paling Sering Tertukar:")
    top_confusions = []
    for (t_code, p_code), cnt in confusion_pairs.most_common(8):
        t_name = TAXONOMY_BY_CODE[t_code].category_name
        p_name = TAXONOMY_BY_CODE[p_code].category_name
        print(f"  Asli [{t_code:>2} {t_name:<18}] -> Ditebak [{p_code:>2} {p_name:<18}] : {cnt:>4} kasus")
        top_confusions.append(
            {
                "true_code": t_code,
                "true_name": t_name,
                "predicted_code": p_code,
                "predicted_name": p_name,
                "count": cnt,
            }
        )

    # Error Analysis: contoh nyata kesalahan model yang paling "percaya diri tapi salah"
    print("\nContoh 8 Kasus Error Analysis (Model Yakin tapi Salah Tebak):")
    error_samples = []
    for text, true_c, pred_c, probs in zip(X_test, y_test, best_pred, best_proba):
        if true_c != pred_c:
            conf = float(np.max(probs))
            error_samples.append((conf, text, int(true_c), int(pred_c)))

    error_samples.sort(key=lambda item: item[0], reverse=True)
    saved_errors = []
    for conf, text, true_c, pred_c in error_samples[:8]:
        preview = text.replace("\n", " ")[:115]
        t_name = TAXONOMY_BY_CODE[true_c].category_name
        p_name = TAXONOMY_BY_CODE[pred_c].category_name
        print(f"  Conf={conf*100:5.1f}% | Asli={true_c} ({t_name}) vs Tebak={pred_c} ({p_name})")
        print(f"    Teks: \"{preview}\"")
        saved_errors.append(
            {
                "confidence": round(conf, 4),
                "true_code": true_c,
                "true_name": t_name,
                "predicted_code": pred_c,
                "predicted_name": p_name,
                "text": text[:300],
            }
        )

    # Simpan model pemenang beserta metadata
    artifact_bundle = {
        "model_name": best_name,
        "pipeline": best_model,
        "classes": [int(c) for c in best_model.classes_],
        "trained_on_rows": len(X_train),
        "tested_on_rows": len(X_test),
        "metrics": best_entry,
    }
    joblib.dump(artifact_bundle, MODEL_PATH, compress=3)

    metrics_payload = {
        "best_model": best_name,
        "dataset_rows": len(df),
        "train_rows": len(X_train),
        "test_rows": len(X_test),
        "comparison": results_summary,
        "top_confusions": top_confusions,
        "sample_high_confidence_errors": saved_errors,
    }
    METRICS_PATH.write_text(json.dumps(metrics_payload, indent=2, ensure_ascii=False), encoding="utf-8")

    model_mb = MODEL_PATH.stat().st_size / (1024 * 1024)
    print("\n" + "=" * 76)
    print(f"[SAVED] Model pemenang : {MODEL_PATH} ({model_mb:.2f} MB)")
    print(f"[SAVED] Laporan metrik : {METRICS_PATH}")
    print("=" * 76)


if __name__ == "__main__":
    main()

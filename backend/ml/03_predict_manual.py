"""
TAHAP 2.5: Uji Coba Manual Model Lokal (Interactive & CLI)
===========================================================
Script ini memuat model terlatih `backend/ml/artifacts/pragmalens_baseline.joblib`
lalu memprediksi kalimat Bahasa Indonesia secara langsung (tanpa Gemini API), lengkap
dengan Top-3 probabilitas kategori dan kata kunci paling berpengaruh.

Cara pakai:
  1. Mode interaktif (ketik kalimat bebas):
       cd backend
       python ml/03_predict_manual.py

  2. Mode sekali jalan (passing kalimat via argumen):
       cd backend
       python ml/03_predict_manual.py --text "Terima kasih banyak ya kak sudah dibantu!"
"""

from __future__ import annotations

import argparse
from pathlib import Path
import sys

import joblib
import numpy as np

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.taxonomy import TAXONOMY_BY_CODE

MODEL_PATH = Path(__file__).resolve().parent / "artifacts" / "pragmalens_baseline.joblib"

DEFAULT_SAMPLES = [
    "Terima kasih banyak ya kak sudah mau bantu jelasin materinya!",
    "Mohon maaf sebelumnya Pak, izin bertanya terkait jadwal revisi.",
    "TOLONG DONG KERJANYA YANG BENER, UDAH DIBILANGIN BERKALI-KALI!!",
    "Wah pintar sekali ya datang jam segini pas rapatnya udah mau selesai.",
    "Dasar bodoh gak punya otak, bisanya cuma nyusahin orang aja.",
    "Capek banget nungguin responnya dari kemarin gak jelas gini anjir.",
]


def extract_top_word_contributions(pipeline, text: str, class_idx: int, top_k: int = 5) -> list[tuple[str, float]]:
    """Ambil kata/frasa dari word_tfidf yang paling mendorong prediksi ke kelas pemenang."""
    features = pipeline.named_steps["features"]
    clf = pipeline.named_steps["clf"]

    word_pipe = features.named_transformers["word_tfidf"]
    tfidf = word_pipe.named_steps["tfidf"]
    prep = word_pipe.named_steps["prep"]

    vec = tfidf.transform(prep.transform([text]))
    if not hasattr(clf, "coef_"):
        return []

    feature_names = tfidf.get_feature_names_out()
    weights = clf.coef_[class_idx][: len(feature_names)]

    nonzero_idx = vec.nonzero()[1]
    scored = []
    for idx in nonzero_idx:
        contrib = float(vec[0, idx] * weights[idx])
        if contrib > 0:
            scored.append((str(feature_names[idx]), contrib))

    scored.sort(key=lambda item: item[1], reverse=True)
    return scored[:top_k]


def predict_single(bundle: dict, text: str) -> None:
    pipeline = bundle["pipeline"]
    classes = [int(c) for c in bundle["classes"]]

    probs = pipeline.predict_proba([text])[0]
    ranked_indices = np.argsort(probs)[::-1]

    best_pos = int(ranked_indices[0])
    best_code = classes[best_pos]
    best_cat = TAXONOMY_BY_CODE[best_code]
    best_conf = float(probs[best_pos]) * 100

    top_words = extract_top_word_contributions(pipeline, text, best_pos, top_k=5)

    print("-" * 74)
    print(f"Teks       : {text}")
    print(f"Prediksi   : [{best_code}] {best_cat.category_name} ({best_cat.main_category})")
    print(f"Keyakinan  : {best_conf:.1f}%")
    if top_words:
        kw_str = ", ".join(f"{w} (+{s:.2f})" for w, s in top_words)
        print(f"Kata kunci : {kw_str}")
    top3_str = " | ".join(
        f"[{classes[i]}] {TAXONOMY_BY_CODE[classes[i]].category_name}: {probs[i]*100:.1f}%"
        for i in ranked_indices[:3]
    )
    print(f"Top-3 Skor : {top3_str}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Uji coba manual model PragmaLens.")
    parser.add_argument("--text", nargs="*", help="Kalimat yang ingin diuji langsung.")
    parser.add_argument("--samples", action="store_true", help="Jalankan contoh kalimat bawaan.")
    args = parser.parse_args()

    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Model belum ditemukan di {MODEL_PATH}. Jalankan dulu: python ml/02_train_baseline.py"
        )

    bundle = joblib.load(MODEL_PATH)
    print(f"[LOADED] Model: {bundle['model_name']} | Dilatih pada {bundle['trained_on_rows']:,} teks")

    if args.samples:
        for sample in DEFAULT_SAMPLES:
            predict_single(bundle, sample)
        print("-" * 74)
        return

    if args.text:
        for t in args.text:
            predict_single(bundle, t)
        print("-" * 74)
        return

    print("\nMode Interaktif — ketik kalimat Bahasa Indonesia lalu tekan Enter.")
    print("Ketik 'exit' atau 'q' untuk keluar.\n")
    while True:
        try:
            user_input = input("Kalimat > ").strip()
        except (EOFError, KeyboardInterrupt):
            print("\nSelesai.")
            break

        if not user_input or user_input.lower() in {"exit", "quit", "q"}:
            print("Selesai.")
            break

        predict_single(bundle, user_input)


if __name__ == "__main__":
    main()

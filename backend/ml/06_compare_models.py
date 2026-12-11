"""
TAHAP 6: Uji Coba Side-by-Side (TF-IDF Baseline vs IndoBERT)
============================================================
Script ini memuat dua model lokal sekaligus:
  1. TF-IDF + Logistic Regression (`artifacts/pragmalens_baseline.joblib`)
  2. IndoBERT (`artifacts/indobert_pragmalens/`)

Lalu membandingkan hasil prediksi kedua model untuk kalimat yang sama
secara langsung di terminal (tanpa Gemini API).

Cara pakai:
  1. Mode interaktif (ketik kalimat bebas):
       cd backend
       python ml/06_compare_models.py

  2. Jalankan contoh kalimat bawaan:
       cd backend
       python ml/06_compare_models.py --samples

  3. Uji kalimat langsung via argumen:
       cd backend
       python ml/06_compare_models.py --text "Terima kasih banyak ya kak!"
"""

from __future__ import annotations

import argparse
import os
from pathlib import Path
import sys
import time

# Batasi thread OpenMP/MKL sebelum import torch agar hemat virtual memory di Windows
os.environ.setdefault("OMP_NUM_THREADS", "1")
os.environ.setdefault("MKL_NUM_THREADS", "1")

import joblib
import numpy as np
import torch  # type: ignore[import-not-found]
from transformers import AutoModelForSequenceClassification, AutoTokenizer  # type: ignore[import-not-found]

torch.set_num_threads(1)

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.taxonomy import TAXONOMY_BY_CODE

ARTIFACTS_DIR = Path(__file__).resolve().parent / "artifacts"
BASELINE_PATH = ARTIFACTS_DIR / "pragmalens_baseline.joblib"
INDOBERT_DIR = ARTIFACTS_DIR / "indobert_pragmalens"

DEFAULT_SAMPLES = [
    "Terima kasih banyak ya kak sudah mau bantu jelasin materinya!",
    "Mohon maaf sebelumnya Pak, izin bertanya terkait jadwal revisi.",
    "TOLONG DONG KERJANYA YANG BENER, UDAH DIBILANGIN BERKALI-KALI!!",
    "Wah pintar sekali ya datang jam segini pas rapatnya udah mau selesai.",
    "Dasar bodoh gak punya otak, bisanya cuma nyusahin orang aja.",
    "Capek banget nungguin responnya dari kemarin gak jelas gini anjir.",
]


def predict_baseline(bundle: dict, text: str) -> dict:
    t0 = time.perf_counter()
    pipeline = bundle["pipeline"]
    classes = [int(c) for c in bundle["classes"]]
    probs = pipeline.predict_proba([text])[0]
    elapsed_ms = (time.perf_counter() - t0) * 1000

    ranked = np.argsort(probs)[::-1]
    best_pos = int(ranked[0])
    best_code = classes[best_pos]
    cat = TAXONOMY_BY_CODE[best_code]
    top3 = [
        (classes[i], TAXONOMY_BY_CODE[classes[i]].category_name, float(probs[i]) * 100)
        for i in ranked[:3]
    ]
    return {
        "code": best_code,
        "name": cat.category_name,
        "main": cat.main_category,
        "conf": float(probs[best_pos]) * 100,
        "top3": top3,
        "ms": elapsed_ms,
    }


def predict_indobert(tokenizer, model, device: torch.device, text: str) -> dict:
    t0 = time.perf_counter()
    inputs = tokenizer(
        text,
        return_tensors="pt",
        truncation=True,
        max_length=128,
    )
    inputs = {k: v.to(device) for k, v in inputs.items()}
    with torch.no_grad():
        logits = model(**inputs).logits
        probs = torch.softmax(logits, dim=-1)[0].cpu().numpy()
    elapsed_ms = (time.perf_counter() - t0) * 1000

    ranked = np.argsort(probs)[::-1]
    best_idx = int(ranked[0])
    best_code = best_idx + 1  # id2label IndoBERT 0..10 -> taxonomy code 1..11
    cat = TAXONOMY_BY_CODE[best_code]
    top3 = [
        (int(i) + 1, TAXONOMY_BY_CODE[int(i) + 1].category_name, float(probs[i]) * 100)
        for i in ranked[:3]
    ]
    return {
        "code": best_code,
        "name": cat.category_name,
        "main": cat.main_category,
        "conf": float(probs[best_idx]) * 100,
        "top3": top3,
        "ms": elapsed_ms,
    }


def format_top3(top3: list[tuple[int, str, float]]) -> str:
    return " | ".join(f"[{c}] {name}: {p:.1f}%" for c, name, p in top3)


def print_comparison(text: str, res_base: dict | None, res_bert: dict | None) -> None:
    print("=" * 78)
    print(f"Teks      : {text}")
    if res_base and res_bert:
        same_11 = res_base["code"] == res_bert["code"]
        same_2 = res_base["main"] == res_bert["main"]
        if same_11:
            status = "SEPAKAT (11 kelas & 2 kelas sama)"
        elif same_2:
            status = f"BEDA SUBKATEGORI (sama-sama {res_bert['main']})"
        else:
            status = "BEDA TOTAL (Sopan vs Tidak Sopan berlawanan)"
        print(f"Status    : {status}")
    print("-" * 78)
    if res_base:
        print(
            f"[TF-IDF ] : [{res_base['code']}] {res_base['name']} ({res_base['main']}) "
            f"| Yakin: {res_base['conf']:.1f}% | {res_base['ms']:.1f} ms"
        )
        print(f"            Top-3: {format_top3(res_base['top3'])}")
    if res_bert:
        print(
            f"[IndoBERT]: [{res_bert['code']}] {res_bert['name']} ({res_bert['main']}) "
            f"| Yakin: {res_bert['conf']:.1f}% | {res_bert['ms']:.1f} ms"
        )
        print(f"            Top-3: {format_top3(res_bert['top3'])}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Bandingkan TF-IDF Baseline vs IndoBERT.")
    parser.add_argument("--text", nargs="*", help="Kalimat yang ingin diuji langsung.")
    parser.add_argument("--samples", action="store_true", help="Jalankan 6 contoh kalimat bawaan.")
    parser.add_argument(
        "--model",
        choices=["both", "indobert", "tfidf"],
        default="both",
        help="Pilih model yang ingin dijalankan (default: both).",
    )
    args = parser.parse_args()

    use_tfidf = args.model in {"both", "tfidf"}
    use_bert = args.model in {"both", "indobert"}

    bundle = None
    if use_tfidf:
        if not BASELINE_PATH.exists():
            raise FileNotFoundError(f"Model TF-IDF tidak ditemukan di {BASELINE_PATH}")
        print("[LOADING] Memuat TF-IDF Baseline...")
        bundle = joblib.load(BASELINE_PATH)

    device = torch.device("cpu")
    tokenizer = None
    model = None
    if use_bert:
        if not INDOBERT_DIR.exists():
            raise FileNotFoundError(f"Folder IndoBERT tidak ditemukan di {INDOBERT_DIR}")
        print("[LOADING] Memuat IndoBERT dari artifacts/indobert_pragmalens/ ...")
        tokenizer = AutoTokenizer.from_pretrained(INDOBERT_DIR)
        model = AutoModelForSequenceClassification.from_pretrained(INDOBERT_DIR).to(device)
        model.eval()

    print(f"[READY] Mode '{args.model}' siap! (Device: CPU)\n")

    def run_one(t: str) -> None:
        r1 = predict_baseline(bundle, t) if bundle is not None else None
        r2 = predict_indobert(tokenizer, model, device, t) if (tokenizer is not None and model is not None) else None
        print_comparison(t, r1, r2)

    if args.samples:
        for sample in DEFAULT_SAMPLES:
            run_one(sample)
        print("=" * 78)
        return

    if args.text:
        for t in args.text:
            run_one(t)
        print("=" * 78)
        return

    print("Mode Interaktif — ketik kalimat Bahasa Indonesia lalu tekan Enter.")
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

        run_one(user_input)
        print()


if __name__ == "__main__":
    main()

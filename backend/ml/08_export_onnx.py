"""
TAHAP 8: Ekspor IndoBERTweet ke ONNX Quantized (Int8) untuk Browser / Transformers.js
=====================================================================================
Mengonversi `backend/ml/artifacts/indobertweet_pragmalens/` menjadi:
  - `onnx/model_quantized.onnx` (~110 MB, 100% kompatibel dengan Transformers.js `dtype: "q8"`)

Lalu memverifikasi bahwa prediksi ONNX quantized cocok dengan model PyTorch asli.
"""

from __future__ import annotations

import gc
import os
from pathlib import Path

os.environ.setdefault("OMP_NUM_THREADS", "1")
os.environ.setdefault("MKL_NUM_THREADS", "1")

import numpy as np
import torch  # type: ignore[import-not-found]
from transformers import AutoModelForSequenceClassification, AutoTokenizer  # type: ignore[import-not-found]

torch.set_num_threads(1)

MODEL_DIR = Path(__file__).resolve().parent / "artifacts" / "indobertweet_pragmalens"
ONNX_DIR = MODEL_DIR / "onnx"
FP32_ONNX = ONNX_DIR / "model.onnx"
QUANT_ONNX = ONNX_DIR / "model_quantized.onnx"

VERIFY_SAMPLES = [
    "Terima kasih banyak ya kak sudah mau bantu jelasin materinya!",
    "Mohon maaf sebelumnya Pak, izin bertanya terkait jadwal revisi.",
    "Dasar bodoh gak punya otak, bisanya cuma nyusahin orang aja.",
]


def main() -> None:
    if not MODEL_DIR.exists():
        raise FileNotFoundError(f"Model tidak ditemukan di {MODEL_DIR}")

    ONNX_DIR.mkdir(parents=True, exist_ok=True)
    print(f"[1/4] Memuat IndoBERTweet dari {MODEL_DIR} ...")
    tokenizer = AutoTokenizer.from_pretrained(MODEL_DIR)
    model = AutoModelForSequenceClassification.from_pretrained(MODEL_DIR)
    model.eval()

    dummy = tokenizer(
        "Terima kasih banyak ya kak sudah membantu!",
        return_tensors="pt",
        truncation=True,
        max_length=160,
    )
    input_ids = dummy["input_ids"]
    attention_mask = dummy["attention_mask"]
    token_type_ids = dummy["token_type_ids"]

    print(f"[2/4] Mengekspor ke ONNX FP32 ({FP32_ONNX.name}) ...")
    with torch.no_grad():
        torch.onnx.export(
            model,
            (input_ids, attention_mask, token_type_ids),
            str(FP32_ONNX),
            input_names=["input_ids", "attention_mask", "token_type_ids"],
            output_names=["logits"],
            dynamic_axes={
                "input_ids": {0: "batch_size", 1: "sequence_length"},
                "attention_mask": {0: "batch_size", 1: "sequence_length"},
                "token_type_ids": {0: "batch_size", 1: "sequence_length"},
                "logits": {0: "batch_size"},
            },
            opset_version=14,
            do_constant_folding=True,
            dynamo=False,
        )

    # Simpan referensi prediksi PyTorch sebelum model PyTorch dibebaskan dari RAM
    pt_refs: list[tuple[str, dict[str, np.ndarray], int, float]] = []
    for text in VERIFY_SAMPLES:
        enc = tokenizer(text, return_tensors="pt", truncation=True, max_length=160)
        with torch.no_grad():
            pt_logits = model(**enc).logits.numpy()[0]
        pt_id = int(np.argmax(pt_logits))
        pt_prob = float(np.exp(pt_logits[pt_id]) / np.sum(np.exp(pt_logits))) * 100
        ort_inputs = {
            "input_ids": enc["input_ids"].numpy().astype(np.int64),
            "attention_mask": enc["attention_mask"].numpy().astype(np.int64),
            "token_type_ids": enc["token_type_ids"].numpy().astype(np.int64),
        }
        pt_refs.append((text, ort_inputs, pt_id, pt_prob))

    del model, dummy, input_ids, attention_mask, token_type_ids
    gc.collect()

    print(f"[3/4] Kuantisasi dinamis Int8 -> {QUANT_ONNX.name} ...")
    import onnxruntime as ort  # type: ignore[import-not-found]
    from onnxruntime.quantization import QuantType, quantize_dynamic  # type: ignore[import-not-found]

    quantize_dynamic(
        model_input=str(FP32_ONNX),
        model_output=str(QUANT_ONNX),
        weight_type=QuantType.QUInt8,
    )

    fp32_mb = FP32_ONNX.stat().st_size / (1024 * 1024)
    q8_mb = QUANT_ONNX.stat().st_size / (1024 * 1024)
    print(f"[SIZE] FP32: {fp32_mb:.1f} MB -> Quantized Int8: {q8_mb:.1f} MB")

    # Hapus FP32 sementara agar hemat disk dan tidak ikut ter-upload ke HF
    FP32_ONNX.unlink(missing_ok=True)
    ext_data = ONNX_DIR / "model.onnx.data"
    if ext_data.exists():
        ext_data.unlink()

    print("[4/4] Verifikasi kecocokan prediksi PyTorch vs ONNX Quantized ...")
    session = ort.InferenceSession(str(QUANT_ONNX), providers=["CPUExecutionProvider"])
    all_match = True
    for text, ort_inputs, pt_id, pt_prob in pt_refs:
        ort_logits = session.run(["logits"], ort_inputs)[0][0]
        ort_id = int(np.argmax(ort_logits))
        ort_prob = float(np.exp(ort_logits[ort_id]) / np.sum(np.exp(ort_logits))) * 100
        match = pt_id == ort_id
        all_match = all_match and match
        print(
            f"  - {'OK' if match else 'DIFF'} | PyTorch: [{pt_id+1}] {pt_prob:.1f}% "
            f"| ONNX-q8: [{ort_id+1}] {ort_prob:.1f}% | \"{text[:48]}...\""
        )

    if not all_match:
        raise RuntimeError("Prediksi ONNX quantized berbeda dari PyTorch!")
    print(f"[DONE] Siap di-upload ke HF: {QUANT_ONNX}")


if __name__ == "__main__":
    main()

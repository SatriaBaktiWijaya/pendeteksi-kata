"""
TAHAP 7: Fine-Tuning IndoBERTweet di Google Colab GPU
===================================================
Script ini dirancang untuk dijalankan di runtime GPU Google Colab (`colab run` atau `colab exec`).
Ia menggunakan split 80/20 yang IDENTIK (`random_state=42`) dengan Tahap 2 & 3 agar perbandingan
performa melawan TF-IDF (65.79% Acc-11, 81.16% Acc-Binary) benar-benar jujur dan setara.

Output yang dihasilkan di Colab:
  - `indobertweet_pragmalens/`     : Folder model & tokenizer IndoBERT terbaik
  - `indobertweet_pragmalens.zip`  : Arsip zip siap download ke `backend/ml/artifacts/`
  - `indobertweet_metrics.json`    : Laporan metrik evaluasi pada 4.835 data uji
"""

from __future__ import annotations

import json
from pathlib import Path
import time

import numpy as np
import pandas as pd
from sklearn.metrics import accuracy_score, classification_report, f1_score
from sklearn.model_selection import train_test_split
import torch
import torch.nn as nn
from torch.utils.data import Dataset
from transformers import (
    AutoModelForSequenceClassification,
    AutoTokenizer,
    EarlyStoppingCallback,
    Trainer,
    TrainingArguments,
)

MODEL_NAME = "indolem/indobertweet-base-uncased"
DATA_PATH = Path("dataset_clean.csv")
NOISE_PATH = Path("suspected_label_noise.csv")
OUTPUT_DIR = Path("indobertweet_pragmalens")
METRICS_PATH = Path("indobertweet_metrics.json")

POLITE_CODES = {1, 2}
CATEGORY_NAMES = {
    1: "Kesopanan positif",
    2: "Kesopanan negatif",
    3: "Sarkastik",
    4: "Menghina",
    5: "Ironi",
    6: "Memarahi",
    7: "Teguran",
    8: "Kritik berlebihan",
    9: "Provokatif",
    10: "Keluhan/emosional",
    11: "Bahasa berulang",
}


class TextClassificationDataset(Dataset):
    def __init__(self, texts: list[str], labels: list[int], tokenizer, max_length: int = 160) -> None:
        self.encodings = tokenizer(
            texts,
            truncation=True,
            padding="max_length",
            max_length=max_length,
        )
        self.labels = labels

    def __len__(self) -> int:
        return len(self.labels)

    def __getitem__(self, idx: int) -> dict[str, torch.Tensor]:
        item = {k: torch.tensor(v[idx], dtype=torch.long) for k, v in self.encodings.items()}
        item["labels"] = torch.tensor(self.labels[idx], dtype=torch.long)
        return item


class WeightedTrainer(Trainer):
    """Trainer dengan class-weighted CrossEntropyLoss agar kelas minoritas tetap dipelajari."""

    def __init__(self, class_weights: torch.Tensor, *args, **kwargs) -> None:
        super().__init__(*args, **kwargs)
        self.class_weights = class_weights

    def compute_loss(self, model, inputs, return_outputs=False, **kwargs):
        labels = inputs.pop("labels")
        outputs = model(**inputs)
        logits = outputs.get("logits")
        loss_fct = nn.CrossEntropyLoss(weight=self.class_weights.to(logits.device))
        loss = loss_fct(logits.view(-1, self.model.config.num_labels), labels.view(-1))
        return (loss, outputs) if return_outputs else loss


def code_to_main(code: int) -> str:
    return "Kesopanan" if int(code) in POLITE_CODES else "Ketidaksopanan"


def compute_metrics_fn(eval_pred):
    logits, labels = eval_pred
    preds = np.argmax(logits, axis=-1)
    acc = accuracy_score(labels, preds)
    macro_f1 = f1_score(labels, preds, average="macro", zero_division=0)
    weighted_f1 = f1_score(labels, preds, average="weighted", zero_division=0)
    return {
        "accuracy": acc,
        "macro_f1": macro_f1,
        "weighted_f1": weighted_f1,
    }


def main() -> None:
    device = "cuda" if torch.cuda.is_available() else "cpu"
    gpu_name = torch.cuda.get_device_name(0) if torch.cuda.is_available() else "CPU"
    print(f"[ENV] Device: {device} ({gpu_name})")

    df = pd.read_csv(DATA_PATH).dropna(subset=["text", "category_code"]).copy()
    df["category_code"] = df["category_code"].astype(int)

    X = df["text"].astype(str).tolist()
    y = df["category_code"].to_numpy()

    # Split 80/20 IDENTIK dengan Tahap 2 & 3
    X_train_full, X_test, y_train_full, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )

    # Bersihkan 470 baris noise ekstrem dari Data Latih saja (jika file tersedia)
    if NOISE_PATH.exists():
        noisy_texts = set(pd.read_csv(NOISE_PATH)["text"].astype(str).tolist())
        keep_mask = [t not in noisy_texts for t in X_train_full]
        X_train_clean = [x for x, k in zip(X_train_full, keep_mask) if k]
        y_train_clean = y_train_full[keep_mask]
        print(f"[CLEAN] Menghapus {len(X_train_full) - len(X_train_clean)} baris noise dari data latih.")
    else:
        X_train_clean, y_train_clean = X_train_full, y_train_full

    # Bagi 10% dari data latih menjadi Validation set (untuk early stopping & pilih checkpoint terbaik)
    X_tr, X_val, y_tr, y_val = train_test_split(
        X_train_clean, y_train_clean, test_size=0.10, random_state=42, stratify=y_train_clean
    )

    # Ubah kode 1..11 menjadi indeks 0..10
    y_tr_idx = [int(c) - 1 for c in y_tr]
    y_val_idx = [int(c) - 1 for c in y_val]
    y_test_idx = [int(c) - 1 for c in y_test]

    # Bobot kelas terhalus (akar kuadrat inverse frequency) agar stabil saat fine-tuning
    counts = np.bincount(y_tr_idx, minlength=11).astype(np.float32)
    counts = np.maximum(counts, 1.0)
    raw_weights = len(y_tr_idx) / (11.0 * counts)
    smooth_weights = np.sqrt(raw_weights)
    smooth_weights = smooth_weights / smooth_weights.mean()
    class_weights = torch.tensor(smooth_weights, dtype=torch.float32)

    print(f"[DATA] Train={len(X_tr):,} | Val={len(X_val):,} | Test={len(X_test):,}")
    print(f"[MODEL] Memuat {MODEL_NAME} ...")

    tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
    model = AutoModelForSequenceClassification.from_pretrained(
        MODEL_NAME,
        num_labels=11,
        id2label={i: CATEGORY_NAMES[i + 1] for i in range(11)},
        label2id={CATEGORY_NAMES[i + 1]: i for i in range(11)},
        ignore_mismatched_sizes=True,
    )

    train_ds = TextClassificationDataset(X_tr, y_tr_idx, tokenizer, max_length=160)
    val_ds = TextClassificationDataset(X_val, y_val_idx, tokenizer, max_length=160)
    test_ds = TextClassificationDataset(X_test, y_test_idx, tokenizer, max_length=160)

    use_fp16 = torch.cuda.is_available() and not torch.cuda.is_bf16_supported()
    use_bf16 = torch.cuda.is_available() and torch.cuda.is_bf16_supported()

    training_args = TrainingArguments(
        output_dir="checkpoints_indobertweet",
        num_train_epochs=4,
        per_device_train_batch_size=32,
        per_device_eval_batch_size=64,
        learning_rate=3e-5,
        weight_decay=0.01,
        warmup_steps=150,
        eval_strategy="epoch",
        save_strategy="epoch",
        load_best_model_at_end=True,
        metric_for_best_model="weighted_f1",
        greater_is_better=True,
        save_total_limit=1,
        fp16=use_fp16,
        bf16=use_bf16,
        logging_steps=100,
        report_to="none",
        seed=42,
    )

    trainer = WeightedTrainer(
        class_weights=class_weights,
        model=model,
        args=training_args,
        train_dataset=train_ds,
        eval_dataset=val_ds,
        compute_metrics=compute_metrics_fn,
        callbacks=[EarlyStoppingCallback(early_stopping_patience=2)],
    )

    t0 = time.perf_counter()
    trainer.train()
    train_sec = time.perf_counter() - t0
    print(f"\n[TRAIN DONE] Selesai dalam {train_sec/60:.1f} menit.")

    # Evaluasi akhir pada 4.835 Data Uji yang tidak pernah tersentuh
    pred_out = trainer.predict(test_ds)
    y_pred_codes = np.argmax(pred_out.predictions, axis=-1) + 1

    acc_11 = accuracy_score(y_test, y_pred_codes)
    macro_f1 = f1_score(y_test, y_pred_codes, average="macro", zero_division=0)
    weighted_f1 = f1_score(y_test, y_pred_codes, average="weighted", zero_division=0)

    y_test_main = [code_to_main(c) for c in y_test]
    y_pred_main = [code_to_main(c) for c in y_pred_codes]
    acc_main = accuracy_score(y_test_main, y_pred_main)
    f1_main = f1_score(y_test_main, y_pred_main, pos_label="Ketidaksopanan")

    print("\n" + "=" * 76)
    print("HASIL EVALUASI INDOBERTWEET PADA 4,835 DATA UJI")
    print("=" * 76)
    print(f"Acc (11 Kelas)       : {acc_11*100:.2f}%")
    print(f"Weighted-F1          : {weighted_f1*100:.2f}%")
    print(f"Macro-F1             : {macro_f1*100:.2f}%")
    print(f"Acc (Sopan/Tdk Sopan): {acc_main*100:.2f}%")
    print("=" * 76)

    labels = sorted(CATEGORY_NAMES.keys())
    target_names = [f"{c:>2} - {CATEGORY_NAMES[c]}" for c in labels]
    print(classification_report(y_test, y_pred_codes, labels=labels, target_names=target_names, digits=3, zero_division=0))

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    trainer.save_model(str(OUTPUT_DIR))
    tokenizer.save_pretrained(str(OUTPUT_DIR))

    import shutil
    shutil.make_archive("indobertweet_pragmalens", "zip", str(OUTPUT_DIR))

    metrics_payload = {
        "model": MODEL_NAME,
        "gpu": gpu_name,
        "train_seconds": round(train_sec, 1),
        "accuracy_11_class": round(float(acc_11), 4),
        "weighted_f1_11_class": round(float(weighted_f1), 4),
        "macro_f1_11_class": round(float(macro_f1), 4),
        "accuracy_2_class_main": round(float(acc_main), 4),
        "f1_2_class_main": round(float(f1_main), 4),
    }
    METRICS_PATH.write_text(json.dumps(metrics_payload, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"[SAVED] Model zip : indobertweet_pragmalens.zip")
    print(f"[SAVED] Metrik    : {METRICS_PATH}")


if __name__ == "__main__":
    main()

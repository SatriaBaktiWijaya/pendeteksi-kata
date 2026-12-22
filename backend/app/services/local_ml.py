"""
Local ML Inference Engine & Paralinguistic Detector untuk PragmaLens.
=====================================================================
Menjalankan model lokal hasil fine-tuning (prioritas: IndoBERTweet -> IndoBERT -> TF-IDF)
tanpa bergantung pada Gemini API, dilengkapi detektor paralinguistik berbasis
temuan kualitatif riset (Capslock, Emoji, dan Partikel wacana Indonesia).
"""

from __future__ import annotations

from dataclasses import dataclass
import logging
import os
from pathlib import Path
import re
import threading

import numpy as np

from app.taxonomy import TAXONOMY_BY_CODE

# Batasi thread OpenMP/MKL sebelum import torch agar hemat virtual memory di Windows
os.environ.setdefault("OMP_NUM_THREADS", "1")
os.environ.setdefault("MKL_NUM_THREADS", "1")

logger = logging.getLogger("pragmalens.ml")

BACKEND_DIR = Path(__file__).resolve().parent.parent.parent
ARTIFACTS_DIR = BACKEND_DIR / "ml" / "artifacts"
INDOBERTWEET_DIR = ARTIFACTS_DIR / "indobertweet_pragmalens"
INDOBERT_DIR = ARTIFACTS_DIR / "indobert_pragmalens"
TFIDF_PATH = ARTIFACTS_DIR / "pragmalens_baseline.joblib"
DEFAULT_HF_MODEL_ID = os.getenv("PRAGMALENS_HF_MODEL_ID", "satriaasli/pragmalens-indobertweet")

# Daftar sinyal paralinguistik & pragmatik (berdasarkan temuan kualitatif Bandung & Jakarta)
POSITIVE_EMOJIS = {"🙏", "😍", "👍", "❤", "❤️", "🥰", "😊", "😁", "🎉", "✨", "🫶", "🤝", "💐"}
NEGATIVE_EMOJIS = {"😒", "🤨", "🤬", "😡", "🙄", "💀", "🤡", "😤", "👎", "🤮", "🖕"}
AMBIGUOUS_EMOJIS = {"🙂", "😂", "😉", "😅", "🤣", "🙃"}
ALL_TRACKED_EMOJIS = POSITIVE_EMOJIS | NEGATIVE_EMOJIS | AMBIGUOUS_EMOJIS

DISCOURSE_PARTICLES = ("sih", "kok", "doang", "dong", "deh", "nih", "tuh", "lah")
MITIGATION_MARKERS = (
    "mohon maaf",
    "terima kasih",
    "makasih",
    "maaf",
    "izin",
    "tolong",
    "silakan",
    "permisi",
    "punten",
)


@dataclass
class LocalPrediction:
    category_code: int
    confidence_score: int
    top3: list[tuple[int, str, float]]
    model_label: str


@dataclass
class ParalinguisticInfo:
    notes: list[str]
    highlighted_tokens: list[str]
    signals: list[str]


def analyze_paralinguistics(text: str) -> ParalinguisticInfo:
    notes: list[str] = []
    tokens: list[str] = []
    signals: list[str] = []

    # 1. Deteksi Capslock
    alpha_chars = [ch for ch in text if ch.isalpha()]
    upper_chars = [ch for ch in alpha_chars if ch.isupper()]
    allcaps_words = re.findall(r"\b[A-Z]{3,}\b", text)
    if len(alpha_chars) >= 6 and (len(upper_chars) / len(alpha_chars)) >= 0.55:
        notes.append("Paralinguistik Capslock dominan (berpotensi memberi kesan penekanan atau nada tinggi)")
        tokens.extend(allcaps_words[:3])
        signals.append("Capslock dominan")
    elif len(allcaps_words) >= 2:
        notes.append(f"Terdapat kata berhuruf kapital penuh ({', '.join(allcaps_words[:3])}) sebagai penekanan")
        tokens.extend(allcaps_words[:3])
        signals.append("Kapital penekanan")

    # 2. Deteksi Emoji
    found_pos = [e for e in POSITIVE_EMOJIS if e in text]
    found_neg = [e for e in NEGATIVE_EMOJIS if e in text]
    found_amb = [e for e in AMBIGUOUS_EMOJIS if e in text]
    if found_neg:
        notes.append(f"Emoji bernuansa negatif/ketidaksenangan terdeteksi ({' '.join(found_neg[:3])})")
        tokens.extend(found_neg[:3])
        signals.append(f"Emoji negatif {' '.join(found_neg[:2])}")
    if found_pos:
        notes.append(f"Emoji positif/mitigasi terdeteksi ({' '.join(found_pos[:3])}) yang melembutkan nada tuturan")
        tokens.extend(found_pos[:3])
        signals.append(f"Emoji positif {' '.join(found_pos[:2])}")
    if found_amb:
        notes.append(
            f"Emoji multitafsir terdeteksi ({' '.join(found_amb[:3])}) — dalam konteks kritik/respon singkat dapat bermakna pasif-agresif"
        )
        tokens.extend(found_amb[:3])
        signals.append(f"Emoji multitafsir {' '.join(found_amb[:2])}")

    # 3. Deteksi Partikel Wacana (temuan kualitatif Bandung & Jakarta)
    lower = text.lower()
    found_particles = [
        p for p in DISCOURSE_PARTICLES if re.search(rf"(?<!\w){re.escape(p)}(?!\w)", lower)
    ]
    if found_particles:
        notes.append(f"Partikel percakapan terdeteksi ({', '.join(found_particles[:3])})")
        tokens.extend(found_particles[:3])
        signals.append(f"Partikel: {', '.join(found_particles[:2])}")

    # 4. Penanda Mitigasi / Kesopanan
    found_mitigation = [
        m for m in MITIGATION_MARKERS if re.search(rf"(?<!\w){re.escape(m)}(?!\w)", lower)
    ]
    if found_mitigation:
        tokens.extend(found_mitigation[:3])
        signals.append(f"Mitigasi: {found_mitigation[0]}")

    dedup_tokens = list(dict.fromkeys(tokens))[:5]
    dedup_signals = list(dict.fromkeys(signals))[:4]
    return ParalinguisticInfo(notes=notes, highlighted_tokens=dedup_tokens, signals=dedup_signals)


class LocalMLEngine:
    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._loaded = False
        self._backend_kind: str = "unloaded"  # "transformer" | "tfidf"
        self._model_label: str = "unloaded"
        self._tokenizer = None
        self._model = None
        self._device = None
        self._tfidf_bundle = None

    @property
    def model_label(self) -> str:
        if not self._loaded:
            self._ensure_loaded()
        return self._model_label

    def get_status(self) -> dict[str, str | bool]:
        if INDOBERTWEET_DIR.exists():
            preferred = "BahasaAsik (local: indobertweet_pragmalens)"
        elif DEFAULT_HF_MODEL_ID:
            preferred = f"BahasaAsik (HF Hub: {DEFAULT_HF_MODEL_ID})"
        elif INDOBERT_DIR.exists():
            preferred = "BahasaAsik (local: indobert_pragmalens)"
        elif TFIDF_PATH.exists():
            preferred = "TF-IDF + Logistic Regression"
        else:
            preferred = "none"
        return {
            "loaded": self._loaded,
            "active_model": self._model_label if self._loaded else preferred,
        }

    def _ensure_loaded(self) -> None:
        if self._loaded:
            return
        with self._lock:
            if self._loaded:
                return

            # Prioritas 1: IndoBERTweet lokal, Prioritas 2: HF Hub (satriaasli/pragmalens-indobertweet), Prioritas 3: IndoBERT lokal
            candidates: list[tuple[str | Path, str]] = []
            if INDOBERTWEET_DIR.exists() and (INDOBERTWEET_DIR / "config.json").exists():
                candidates.append((INDOBERTWEET_DIR, "BahasaAsik"))
            if DEFAULT_HF_MODEL_ID:
                candidates.append((DEFAULT_HF_MODEL_ID, "BahasaAsik"))
            if INDOBERT_DIR.exists() and (INDOBERT_DIR / "config.json").exists():
                candidates.append((INDOBERT_DIR, "BahasaAsik"))

            for model_source, label in candidates:
                try:
                    import torch  # type: ignore[import-not-found]
                    from transformers import (  # type: ignore[import-not-found]
                        AutoModelForSequenceClassification,
                        AutoTokenizer,
                    )

                    torch.set_num_threads(max(1, int(os.getenv("OMP_NUM_THREADS", "1"))))
                    self._device = torch.device("cpu")
                    self._tokenizer = AutoTokenizer.from_pretrained(model_source)
                    self._model = AutoModelForSequenceClassification.from_pretrained(model_source).to(
                        self._device
                    )
                    self._model.eval()
                    self._backend_kind = "transformer"
                    self._model_label = label
                    self._loaded = True
                    logger.info("Local ML Engine loaded: %s from %s", label, model_source)
                    return
                except Exception as exc:
                    logger.warning("Gagal memuat %s dari %s (%s), mencoba fallback berikutnya.", label, model_source, exc)

            # Prioritas 3: TF-IDF Baseline
            if TFIDF_PATH.exists():
                import joblib

                self._tfidf_bundle = joblib.load(TFIDF_PATH)
                self._backend_kind = "tfidf"
                self._model_label = "TF-IDF Baseline"
                self._loaded = True
                logger.info("Local ML Engine loaded: TF-IDF from %s", TFIDF_PATH)
                return

            raise RuntimeError(
                "Tidak ada model lokal yang ditemukan di backend/ml/artifacts/. "
                "Pastikan folder indobertweet_pragmalens/ atau pragmalens_baseline.joblib tersedia."
            )

    def predict_batch(self, texts: list[str], batch_size: int = 32) -> list[LocalPrediction]:
        if not texts:
            return []
        self._ensure_loaded()

        if self._backend_kind == "transformer":
            return self._predict_transformer(texts, batch_size=batch_size)
        return self._predict_tfidf(texts)

    def _predict_transformer(self, texts: list[str], batch_size: int = 32) -> list[LocalPrediction]:
        import torch  # type: ignore[import-not-found]

        assert self._tokenizer is not None and self._model is not None and self._device is not None
        predictions: list[LocalPrediction] = []

        for start in range(0, len(texts), batch_size):
            chunk = texts[start : start + batch_size]
            inputs = self._tokenizer(
                chunk,
                return_tensors="pt",
                padding=True,
                truncation=True,
                max_length=160,
            )
            inputs = {k: v.to(self._device) for k, v in inputs.items()}
            with torch.no_grad():
                logits = self._model(**inputs).logits
                probs_batch = torch.softmax(logits, dim=-1).cpu().numpy()

            for probs in probs_batch:
                ranked = np.argsort(probs)[::-1]
                best_idx = int(ranked[0])
                best_code = best_idx + 1  # id2label 0..10 -> taxonomy code 1..11
                conf = int(round(float(probs[best_idx]) * 100))
                top3 = [
                    (int(i) + 1, TAXONOMY_BY_CODE[int(i) + 1].category_name, round(float(probs[i]) * 100, 1))
                    for i in ranked[:3]
                ]
                predictions.append(
                    LocalPrediction(
                        category_code=best_code,
                        confidence_score=max(0, min(100, conf)),
                        top3=top3,
                        model_label=self._model_label,
                    )
                )

        return predictions

    def _predict_tfidf(self, texts: list[str]) -> list[LocalPrediction]:
        assert self._tfidf_bundle is not None
        pipeline = self._tfidf_bundle["pipeline"]
        classes = [int(c) for c in self._tfidf_bundle["classes"]]
        probs_batch = pipeline.predict_proba(texts)

        predictions: list[LocalPrediction] = []
        for probs in probs_batch:
            ranked = np.argsort(probs)[::-1]
            best_pos = int(ranked[0])
            best_code = classes[best_pos]
            conf = int(round(float(probs[best_pos]) * 100))
            top3 = [
                (classes[i], TAXONOMY_BY_CODE[classes[i]].category_name, round(float(probs[i]) * 100, 1))
                for i in ranked[:3]
            ]
            predictions.append(
                LocalPrediction(
                    category_code=best_code,
                    confidence_score=max(0, min(100, conf)),
                    top3=top3,
                    model_label=self._model_label,
                )
            )
        return predictions


_ENGINE_INSTANCE: LocalMLEngine | None = None
_ENGINE_LOCK = threading.Lock()


def get_local_ml_engine() -> LocalMLEngine:
    global _ENGINE_INSTANCE
    if _ENGINE_INSTANCE is None:
        with _ENGINE_LOCK:
            if _ENGINE_INSTANCE is None:
                _ENGINE_INSTANCE = LocalMLEngine()
    return _ENGINE_INSTANCE


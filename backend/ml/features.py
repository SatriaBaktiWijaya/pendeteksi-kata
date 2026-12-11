"""
Modul ekstraksi fitur teks & paralinguistik untuk PragmaLens ML.

Kenapa dipisah di file sendiri (`ml/features.py`) dan tidak ditaruh di script training?
Karena saat model disimpan dengan `joblib.dump(...)` lalu nanti dimuat ulang oleh backend
FastAPI (`joblib.load(...)`), Python membutuhkan modul import yang stabil agar class custom
seperti `ParalinguisticFeatureExtractor` bisa ditemukan dengan aman.
"""

from __future__ import annotations

import math
import re
from typing import Iterable

import numpy as np
from scipy.sparse import csr_matrix
from sklearn.base import BaseEstimator, TransformerMixin

URL_RE = re.compile(r"https?://\S+|www\.\S+", flags=re.IGNORECASE)
MENTION_RE = re.compile(r"@[A-Za-z0-9_]+")
ELONGATION_RE = re.compile(r"(.)\1{2,}", flags=re.IGNORECASE)
# Rentang umum karakter emoji Unicode
EMOJI_RE = re.compile(
    "["
    "\U0001F300-\U0001F5FF"
    "\U0001F600-\U0001F64F"
    "\U0001F680-\U0001F6FF"
    "\U0001F900-\U0001F9FF"
    "\U0001FA70-\U0001FAFF"
    "\u2600-\u26FF"
    "\u2700-\u27BF"
    "]"
)


def preprocess_text_for_tfidf(text: str) -> str:
    """
    Membersihkan noise teknis (URL & username) sambil TETAP MEMPERTAHANKAN
    sinyal penting bahasa media sosial seperti tanda seru, tanda tanya,
    pengulangan huruf, dan emoji.
    """
    cleaned = str(text or "")
    cleaned = URL_RE.sub(" ", cleaned)
    cleaned = MENTION_RE.sub(" ", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip().lower()
    return cleaned


class TextPreprocessor(BaseEstimator, TransformerMixin):
    """Transformer scikit-learn untuk menerapkan `preprocess_text_for_tfidf` ke daftar teks."""

    def fit(self, X: Iterable[str], y=None):
        return self

    def transform(self, X: Iterable[str]) -> list[str]:
        return [preprocess_text_for_tfidf(text) for text in X]


class ParalinguisticFeatureExtractor(BaseEstimator, TransformerMixin):
    """
    Mengekstrak 8 fitur paralinguistik dari teks asli (sebelum diubah ke huruf kecil):
      1. Rasio huruf kapital (sinyal CAPSLOCK)
      2. Rasio kata yang seluruhnya huruf kapital (panjang >= 3)
      3. Jumlah tanda seru (!) dalam skala log
      4. Jumlah tanda tanya (?) dalam skala log
      5. Jumlah pemanjangan karakter berulang (mis. 'aaa', '!!!', '???')
      6. Rasio kata berulang (sinyal kategori 11: Bahasa berulang)
      7. Jumlah emoji dalam skala log
      8. Panjang kata teks dalam skala log
    """

    def fit(self, X: Iterable[str], y=None):
        return self

    def transform(self, X: Iterable[str]) -> csr_matrix:
        rows: list[list[float]] = []
        for raw_text in X:
            text = str(raw_text or "")
            no_url = URL_RE.sub(" ", text)
            no_mention = MENTION_RE.sub(" ", no_url)

            alpha_chars = [ch for ch in no_mention if ch.isalpha()]
            upper_chars = [ch for ch in alpha_chars if ch.isupper()]
            upper_ratio = len(upper_chars) / max(len(alpha_chars), 1)

            tokens = re.findall(r"[A-Za-z]+", no_mention)
            long_tokens = [tok for tok in tokens if len(tok) >= 3]
            caps_words = [tok for tok in long_tokens if tok.isupper()]
            caps_word_ratio = len(caps_words) / max(len(long_tokens), 1)

            excl_score = math.log1p(no_mention.count("!"))
            quest_score = math.log1p(no_mention.count("?"))
            elongation_score = math.log1p(len(ELONGATION_RE.findall(no_mention)))

            lower_tokens = [tok.lower() for tok in tokens]
            if len(lower_tokens) >= 2:
                unique_ratio = len(set(lower_tokens)) / len(lower_tokens)
                word_repeat_ratio = 1.0 - unique_ratio
            else:
                word_repeat_ratio = 0.0

            emoji_score = math.log1p(len(EMOJI_RE.findall(no_mention)))
            log_word_count = math.log1p(len(no_mention.split()))

            rows.append(
                [
                    upper_ratio,
                    caps_word_ratio,
                    excl_score,
                    quest_score,
                    elongation_score,
                    word_repeat_ratio,
                    emoji_score,
                    log_word_count,
                ]
            )

        return csr_matrix(np.asarray(rows, dtype=np.float64))

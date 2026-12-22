# ==============================================================================
# ASIK! / BahasaAsik Backend — Hugging Face Spaces (Docker SDK, Port 7860)
# Menjalankan FastAPI + Model Lokal BahasaAsik (IndoBERTweet CPU) + Supabase DB
# ==============================================================================
FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    OMP_NUM_THREADS=2 \
    MKL_NUM_THREADS=2 \
    HF_HOME=/home/user/.cache/huggingface \
    PRAGMALENS_HF_MODEL_ID=satriaasli/pragmalens-indobertweet \
    PRELOAD_ML_ON_STARTUP=true \
    COOKIE_SECURE=true \
    COOKIE_SAMESITE=none \
    ALLOW_HF_IFRAME=true

# Buat user non-root UID 1000 (standar wajib Hugging Face Spaces)
RUN useradd -m -u 1000 user
WORKDIR /home/user/app

# 1. Install CPU-only PyTorch terlebih dahulu (hemat >2 GB dibanding wheel CUDA)
RUN pip install --upgrade pip && \
    pip install --index-url https://download.pytorch.org/whl/cpu torch

# 2. Install dependensi backend & transformers (pin bcrypt==4.0.1 agar kompatibel passlib)
COPY requirements-hf.txt ./requirements-hf.txt
RUN pip install -r requirements-hf.txt

# 3. Pre-download bobot model BahasaAsik dari Hugging Face Hub ke dalam image
#    sehingga container langsung siap dalam hitungan detik tanpa download ulang saat cold start
RUN mkdir -p /home/user/.cache/huggingface && \
    python -c "from transformers import AutoTokenizer, AutoModelForSequenceClassification; \
m = 'satriaasli/pragmalens-indobertweet'; \
AutoTokenizer.from_pretrained(m); \
AutoModelForSequenceClassification.from_pretrained(m); \
print('Pre-cached model OK:', m)"

# 4. Salin kode aplikasi backend (tanpa .env, tanpa *.db, tanpa data mentah/ml artifacts)
COPY --chown=user:user app ./app
COPY --chown=user:user seed_autolabel_rules.py seed_quest.py ./

RUN chown -R user:user /home/user
USER user

EXPOSE 7860

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "7860"]

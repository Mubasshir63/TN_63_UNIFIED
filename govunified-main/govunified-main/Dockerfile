# ============================================================
# GovUnified – FastAPI Multilingual Voice Assistant
# ============================================================
FROM python:3.11-slim AS base

# Prevent Python from buffering stdout/stderr
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1

# System dependencies (ffmpeg for Whisper STT, git + build-essential for pip builds)
RUN apt-get update && \
    apt-get install -y --no-install-recommends ffmpeg git build-essential espeak-ng libespeak1 && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app

# ---- Dependencies layer (cached) ----
COPY requirements.txt .
# setuptools<70 provides pkg_resources needed by openai-whisper's setup.py
RUN pip install --no-cache-dir --upgrade pip "setuptools<70" wheel
# openai-whisper uses a legacy setup.py that imports pkg_resources;
# pip's build isolation hides setuptools, so we install it separately.
# We also install torch and numpy first to satisfy its build environment.
RUN pip install --no-cache-dir torch==2.5.1 numpy==1.26.4
RUN pip install --no-cache-dir --no-build-isolation openai-whisper==20240930
RUN pip install --no-cache-dir -r requirements.txt

# ---- Application code ----
COPY ai/ ./ai/
COPY data/ ./data/
COPY frontend/ ./frontend/

# Expose the FastAPI port
EXPOSE 8000

# Run with uvicorn
CMD ["uvicorn", "ai.app:app", "--host", "0.0.0.0", "--port", "8000"]

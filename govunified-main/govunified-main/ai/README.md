# AI Service Module

Multilingual, low-latency, voice-enabled AI service used by GovUnified.

## Features

- Lightweight LLM via Ollama (Qwen 2.5 - 3B)
- RAG-first architecture with FAISS
- SentenceTransformer embeddings
- NLLB-200 multilingual translation
- Whisper speech recognition (offline)
- Edge-TTS neural voice synthesis (online) with offline fallback
- **Low-Latency Architecture**: Non-blocking Kafka event publishing via `BackgroundTasks`.
- **Streaming Responses**: Server-Sent Events (SSE) for instant generative text feedback.
- FastAPI backend with async concurrency controls.
- DB logging (both SQLite `chat_logs.db` and PostgreSQL Complaints) is fully offloaded to the async Kafka consumer to keep the API fast.

## Complaint Database Configuration

Set these environment variables for complaint storage:

- `PG_HOST`
- `PG_PORT`
- `PG_USER`
- `PG_PASSWORD`
- `PG_DATABASE`

## Complaint Endpoints

- `POST /register-complaint`
- `GET /complaints`
- `GET /complaints/{id}`

## Main Components

- `app.py`: FastAPI app entrypoint and API routes.
- `database.py`: Interaction logging and usage stats.
- `complaints_db.py`: PostgreSQL async SQLAlchemy engine/session/model/CRUD.
- `multilingual_pipeline.py`: Language detection, translation, retrieval, and response generation.
- `rag/`: FAISS indexer and retriever.
- `speech/`: STT (Whisper) and TTS (Edge-TTS / pyttsx3).
- `translation/`: NLLB-based multilingual translation.
- `language/`: Language detection utilities.

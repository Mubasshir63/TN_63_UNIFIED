# GovUnified: Multilingual AI Voice Assistant

A production-ready, offline-capable voice assistant for Government services. Supporting Tamil, Hindi, and English with high-quality neural voice output and a RAG-first (Retrieval Augmented Generation) architecture optimized for low latency.

## 🚀 Features

- Multilingual Support: Auto-detects and speaks Tamil, Hindi, and English.
- Neural Voice (Edge-TTS): High-quality, human-like speech (Online). Falls back to offline robotic voice if needed.
- Async & Streaming (New): Server-Sent Events (SSE) for instant LLM response streaming, and non-blocking Kafka publishing for low latency.
- RAG-First Brain: Answers questions strictly based on government documents. Skips LLM calls when confident.
- Low-Latency Optimized: Fast embeddings, FAISS search, short responses, and a lightweight LLM.
- Privacy First: Uses a local LLM via Ollama (no cloud inference).

## 🛠️ Prerequisites (Install these first on the new PC)

To run this on a new computer, you need 3 things installed:

### 1. Python (3.10+)

- Download: [Python.org](https://www.python.org/downloads/)
- Important: Check the box "Add Python to PATH" during installation.

### 2. Ollama (The Brain)

- Download: [Ollama.com/download](https://ollama.com/download)
- Install it, then open a terminal and run:

```powershell
ollama pull qwen2.5:3b
```

A lightweight, fast instruction-tuned model optimized for RAG-based assistants.

### 3. FFmpeg (For Hearing)

- Required for Whisper (Speech-to-Text) to work.
- Easy Install (using Winget): Open PowerShell as Administrator and run:

```powershell
winget install ffmpeg
```

Restart your terminal after installing.

## 📦 Installation Guide

### Clone the Repository

```powershell
git clone https://github.com/Mubasshir63/govunified.git
cd govunified
```

### Create a Virtual Environment (Recommended)

```powershell
python -m venv venv
.\venv\Scripts\activate
```

### Install Dependencies

```powershell
pip install -r requirements.txt
```

## ▶️ How to Run

### Start Ollama (if not running)

```powershell
ollama serve
```

### Start the GovUnified Server

```powershell
uvicorn ai.app:app --host 0.0.0.0 --port 8000
```

### Verify

- **Chatbot UI**: Open [http://localhost:8000/](http://localhost:8000/) to access the integrated web interface.
- **API Documentation**: Open [http://localhost:8000/docs](http://localhost:8000/docs) to test endpoints manually.
- **Voice Test**: Use `/voice-to-text` or `/voice-to-voice` via UI or API to test spoken interaction.

## ❓ Troubleshooting

| Issue                       | Solution                                                                     |
| :-------------------------- | :--------------------------------------------------------------------------- |
| "Please contact support"    | No relevant documents found. Load PDFs into data/ and rebuild the index.     |
| "System Error"              | Ensure Ollama is running (ollama serve).                                     |
| "Dll load failed" (Torch)   | Install VC++ Redistributable: https://aka.ms/vs/17/release/vc_redist.x64.exe |
| "FileNotFoundError: ffmpeg" | Install FFmpeg and restart the terminal.                                     |
| "Voice is Robotic"          | Check internet connection (Edge-TTS needs internet).                         |

## 🐳 Docker Deployment

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.

### Quick Start

```bash
# Build and start all services
docker compose up --build

# First time only — pull the LLM model into the Ollama container
docker compose exec ollama ollama pull qwen2.5:3b
```

> [!NOTE]
> If you run `docker compose down -v`, your data (databases and downloaded models) will be deleted. You will need to re-pull the `qwen2.5:3b` model afterwards.

### Services

| Service        | URL                    | Description         |
| :------------- | :--------------------- | :------------------ |
| **App**        | http://localhost:8000  | FastAPI application |
| **PostgreSQL** | localhost:5432         | Complaints database |
| **Ollama**     | http://localhost:11434 | Local LLM inference |
| **Kafka**      | localhost:9092         | Event streaming     |
| **Zookeeper**  | localhost:2181         | Kafka coordination  |

### Useful Commands

```bash
# Stop all services
docker compose down

# Stop and remove all data volumes
docker compose down -v

# View logs
docker compose logs -f app
```

## 📨 Kafka Event Streaming

The application publishes real-time events to Apache Kafka for analytics and integrations.

### Topics

| Topic                   | Event Type                         | Trigger                                 |
| :---------------------- | :--------------------------------- | :-------------------------------------- |
| `govunified.chat`       | `chat_response`                    | Text chat via `/chat`                   |
| `govunified.voice`      | `voice_to_text` / `voice_to_voice` | Voice endpoints                         |
| `govunified.complaints` | `complaint_registered`             | New complaint via `/register-complaint` |

### Consuming Events

```bash
# Read chat events from Kafka
docker compose exec kafka kafka-console-consumer \
  --bootstrap-server localhost:9092 \
  --topic govunified.chat \
  --from-beginning
```

### Running the Analytics & DB Consumer

The consumer now handles ALL synchronous database logs (`chat_logs.db`) and complaint processing natively to keep the FastAPI endpoints perfectly non-blocking. Run it independently:

```bash
python -m ai.kafka.consumer
```

### Configuration

| Environment Variable      | Default                  | Description                     |
| :------------------------ | :----------------------- | :------------------------------ |
| `KAFKA_BOOTSTRAP_SERVERS` | `localhost:9092`         | Kafka broker address            |
| `KAFKA_ENABLED`           | `true`                   | Set to `false` to disable Kafka |
| `OLLAMA_BASE_URL`         | `http://localhost:11434` | Ollama server URL               |

## 📂 Project Structure

- ai/app.py: Main FastAPI server entry point.
- ai/multilingual_pipeline.py: Core logic (Language Detection + Translation + RAG + LLM).
- ai/rag/: FAISS indexing and retrieval.
- ai/speech/: Speech-to-Text (Whisper) and Text-to-Speech (Edge-TTS).
- ai/kafka/: Kafka producer and consumer for event streaming.
- data/: Government documents (PDFs / JSON) used by RAG.
- Dockerfile: Container image for the FastAPI application.
- docker-compose.yml: Multi-service orchestration (App, PostgreSQL, Ollama, Kafka).

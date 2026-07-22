import os
from pathlib import Path
from dotenv import load_dotenv

# Load .env file relative to this file's location
load_dotenv(dotenv_path=Path(__file__).parent / ".env")

# Concurrency Limits
# Prevent CPU thrashing by limiting parallel heavy operations
MAX_CONCURRENT_TRANSCRIPTIONS = 1  # Whisper is CPU heavy
MAX_CONCURRENT_TTS = 1  # XTTS is CPU heavy
MAX_CONCURRENT_LLM = 2  # Ollama can usually handle a bit more, but keep low for local

# Database
DB_PATH = "chat_logs.db"
PG_HOST = os.getenv("PG_HOST")
PG_PORT = os.getenv("PG_PORT", "5432")
PG_USER = os.getenv("PG_USER")
PG_PASSWORD = os.getenv("PG_PASSWORD")
PG_DATABASE = os.getenv("PG_DATABASE")

# Kafka
KAFKA_BOOTSTRAP_SERVERS = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
KAFKA_ENABLED = os.getenv("KAFKA_ENABLED", "true").lower() == "true"

# Ollama
OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")

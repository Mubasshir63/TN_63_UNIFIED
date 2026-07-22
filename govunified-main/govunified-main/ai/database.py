import aiosqlite
import time
from .config import DB_PATH

async def init_db():
    """Initialize the database and create tables if not exist."""
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute("""
            CREATE TABLE IF NOT EXISTS interactions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp REAL,
                input_language TEXT,
                english_query TEXT,
                response_text TEXT,
                endpoint_type TEXT,
                latency_ms REAL
            )
        """)
        await db.commit()

async def log_interaction(
    input_lang: str,
    english_query: str,
    response_text: str,
    endpoint_type: str,
    latency_ms: float
):
    """Log a single chat interaction."""
    try:
        async with aiosqlite.connect(DB_PATH) as db:
            await db.execute(
                """
                INSERT INTO interactions 
                (timestamp, input_language, english_query, response_text, endpoint_type, latency_ms)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (time.time(), input_lang, english_query, response_text, endpoint_type, latency_ms)
            )
            await db.commit()
    except Exception as e:
        print(f"Failed to log interaction: {e}")

async def get_stats():
    """Get simple usage stats."""
    async with aiosqlite.connect(DB_PATH) as db:
        async with db.execute("SELECT COUNT(*), AVG(latency_ms) FROM interactions") as cursor:
            row = await cursor.fetchone()
            return {
                "total_requests": row[0],
                "avg_latency_ms": row[1] if row[1] else 0
            }

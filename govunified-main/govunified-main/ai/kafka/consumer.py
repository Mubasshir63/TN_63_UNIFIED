"""
Example Kafka consumer for GovUnified analytics.

Subscribes to all govunified.* topics and prints received events.
Use this as a starting point for building analytics pipelines.

Run standalone:
    python -m ai.kafka.consumer
"""

import asyncio
import json
import os
import signal
import traceback

from aiokafka import AIOKafkaConsumer

from ai.database import init_db, log_interaction
from ai.complaints_db import init_complaints_db, _get_engine, register_complaint

KAFKA_BOOTSTRAP_SERVERS = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
CONSUMER_GROUP = "govunified-worker"
TOPICS = [
    "govunified.chat",
    "govunified.voice",
    "govunified.complaints",
]


async def process_event(topic: str, value: dict) -> None:
    payload = value.get("payload", {})
    try:
        if topic in ("govunified.chat", "govunified.voice"):
            # Offload analytics/logging
            await log_interaction(
                input_lang=payload.get("input_language")
                or payload.get("detected_language")
                or "unknown",
                english_query=payload.get("english_query", ""),
                response_text=payload.get("response", ""),
                endpoint_type=value.get("event_type", "unknown"),
                latency_ms=payload.get("latency_ms", 0.0),
            )
        elif topic == "govunified.complaints":
            # Direct complaint insertion logic
            _, factory = _get_engine()
            if factory is not None:
                async with factory() as session:
                    await register_complaint(
                        session,
                        name=payload.get("name", ""),
                        contact=payload.get("contact", ""),
                        category=payload.get("category", ""),
                        complaint_text=payload.get("complaint_text", ""),
                    )
    except Exception as e:
        print(f"Error processing event from {topic}: {e}")
        traceback.print_exc()


async def consume() -> None:
    """Connect to Kafka, initialize DBs, and consume events forever."""
    print("Initializing databases from consumer...")
    await init_db()
    await init_complaints_db()

    consumer = AIOKafkaConsumer(
        *TOPICS,
        bootstrap_servers=KAFKA_BOOTSTRAP_SERVERS,
        group_id=CONSUMER_GROUP,
        value_deserializer=lambda v: json.loads(v.decode("utf-8")),
        auto_offset_reset="earliest",
    )

    await consumer.start()
    print(f"Consumer started — listening on: {', '.join(TOPICS)}")

    try:
        async for msg in consumer:
            print(f"Received [{msg.topic}] event_type={msg.value.get('event_type')}")
            await process_event(msg.topic, msg.value)
    finally:
        await consumer.stop()
        print("Consumer stopped.")


def _main() -> None:
    loop = asyncio.new_event_loop()

    # Graceful shutdown on Ctrl+C
    for sig in (signal.SIGINT, signal.SIGTERM):
        try:
            loop.add_signal_handler(sig, lambda: loop.stop())
        except NotImplementedError:
            # Windows doesn't support add_signal_handler
            pass

    try:
        loop.run_until_complete(consume())
    except KeyboardInterrupt:
        print("\nShutting down consumer…")
    finally:
        loop.close()


if __name__ == "__main__":
    _main()

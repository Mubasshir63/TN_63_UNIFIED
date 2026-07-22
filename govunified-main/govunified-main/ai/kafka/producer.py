"""
Async Kafka producer for GovUnified event streaming.

Usage:
    from ai.kafka.producer import kafka_producer

    # In FastAPI lifespan:
    await kafka_producer.start()   # on startup
    await kafka_producer.stop()    # on shutdown

    # In endpoint handlers:
    await kafka_producer.send_event("govunified.chat", {
        "user_query": "...",
        "response": "...",
    })
"""

from __future__ import annotations

import json
import time
import traceback
from typing import Any

from aiokafka import AIOKafkaProducer

from ..config import KAFKA_BOOTSTRAP_SERVERS, KAFKA_ENABLED


class KafkaEventProducer:
    """Fire-and-forget async Kafka producer.

    All public methods are safe to call even when Kafka is disabled or
    unavailable — errors are logged but never raised to the caller.
    """

    def __init__(self) -> None:
        self._producer: AIOKafkaProducer | None = None
        self._started = False

    # ── Lifecycle ────────────────────────────────────────────

    async def start(self) -> None:
        """Connect to the Kafka cluster. No-op if KAFKA_ENABLED is False."""
        if not KAFKA_ENABLED:
            print("Kafka is DISABLED (KAFKA_ENABLED=false). Skipping producer init.")
            return

        self._producer = AIOKafkaProducer(
            bootstrap_servers=KAFKA_BOOTSTRAP_SERVERS,
            value_serializer=lambda v: json.dumps(v).encode("utf-8"),
            request_timeout_ms=10_000,
            retry_backoff_ms=500,
            # Batch up to 5 ms worth of messages for better throughput
            linger_ms=5,
        )
        try:
            await self._producer.start()
            self._started = True
            print(f"Kafka producer connected to {KAFKA_BOOTSTRAP_SERVERS}")
        except Exception:
            print(f"Kafka producer failed to start: {traceback.format_exc()}")
            # Cleanly close the partially-initialised producer to avoid
            # the "Unclosed AIOKafkaProducer" ResourceWarning.
            try:
                await self._producer.stop()
            except Exception:
                pass
            self._producer = None
            self._started = False

    async def stop(self) -> None:
        """Gracefully flush and close the producer."""
        if self._producer and self._started:
            try:
                await self._producer.stop()
                print("Kafka producer stopped.")
            except Exception:
                print(f"Kafka producer stop error: {traceback.format_exc()}")
            finally:
                self._producer = None
                self._started = False

    # ── Publishing ───────────────────────────────────────────

    async def send_event(
        self,
        topic: str,
        data: dict[str, Any],
        event_type: str | None = None,
    ) -> None:
        """Publish an event to *topic*. Non-blocking & failure-safe.

        Parameters
        ----------
        topic:
            Kafka topic name, e.g. ``"govunified.chat"``.
        data:
            Arbitrary JSON-serializable payload.
        event_type:
            Optional label added to the envelope (e.g. ``"chat_response"``).
        """
        if not self._started or self._producer is None:
            return  # silently skip

        envelope = {
            "timestamp": time.time(),
            "event_type": event_type or topic.split(".")[-1],
            "payload": data,
        }

        try:
            # send() is non-blocking (fire-and-forget), whereas send_and_wait()
            # waits for the broker acknowledgment.
            await self._producer.send(topic, envelope)
        except Exception:
            # Fire-and-forget: log but don't propagate
            print(f"Kafka send failed [{topic}]: {traceback.format_exc()}")


# ── Global singleton ─────────────────────────────────────────
kafka_producer = KafkaEventProducer()

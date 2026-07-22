from __future__ import annotations

import os
from datetime import datetime
from pathlib import Path
from typing import AsyncGenerator
from urllib.parse import quote_plus

from sqlalchemy import DateTime, Integer, String, func, select, text
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
from dotenv import load_dotenv

load_dotenv(dotenv_path=Path(__file__).with_name(".env"))


# ---------------------------------------------------------------------------
# Engine — built lazily so a missing PG config doesn't crash the whole app
# ---------------------------------------------------------------------------

_engine = None
_AsyncSessionFactory = None
_pg_available = False


def _try_build_database_url() -> str | None:
    """
    Build the PostgreSQL connection URL from environment variables.
    Returns None (and logs a warning) if any required variable is missing.
    """
    host = os.getenv("PG_HOST")
    port = os.getenv("PG_PORT", "5432")
    user = os.getenv("PG_USER")
    password = os.getenv("PG_PASSWORD")
    database = os.getenv("PG_DATABASE")

    env_vars = {
        "PG_HOST": host,
        "PG_USER": user,
        "PG_PASSWORD": password,
        "PG_DATABASE": database,
    }
    missing = [k for k, v in env_vars.items() if not v]

    if missing:
        print(
            f"WARNING: PostgreSQL env vars missing ({', '.join(missing)}). "
            "Complaints DB will be disabled."
        )
        return None

    assert user is not None and password is not None  # already validated above
    user_enc = quote_plus(user)
    pwd_enc = quote_plus(password)
    return f"postgresql+asyncpg://{user_enc}:{pwd_enc}@{host}:{port}/{database}"


def _get_engine():
    global _engine, _AsyncSessionFactory, _pg_available
    if _engine is None:
        url = _try_build_database_url()
        if url is None:
            _pg_available = False
            return None, None
        _engine = create_async_engine(url, pool_pre_ping=True)
        _AsyncSessionFactory = async_sessionmaker(
            _engine, class_=AsyncSession, expire_on_commit=False
        )
        _pg_available = True
    return _engine, _AsyncSessionFactory


# Expose for backward-compat (consumer.py uses AsyncSessionFactory directly)
@property
def AsyncSessionFactory():  # noqa: N802
    _, factory = _get_engine()
    return factory


# ---------------------------------------------------------------------------
# ORM Models
# ---------------------------------------------------------------------------


class Base(DeclarativeBase):
    pass


class Complaint(Base):
    __tablename__ = "complaints"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    contact: Mapped[str] = mapped_column(String(255), nullable=False)
    category: Mapped[str] = mapped_column(String(255), nullable=False)
    complaint_text: Mapped[str] = mapped_column(String, nullable=False)
    status: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        default="Registered",
        server_default=text("'Registered'"),
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=datetime.utcnow,
        server_default=func.now(),
    )


# ---------------------------------------------------------------------------
# DB Lifecycle
# ---------------------------------------------------------------------------


async def init_complaints_db() -> None:
    engine, _ = _get_engine()
    if engine is None:
        print("Complaints DB skipped (PostgreSQL not configured).")
        return
    try:
        async with engine.begin() as connection:
            await connection.run_sync(Base.metadata.create_all)
        print("Complaints DB initialized.")
    except Exception as e:
        print(f"WARNING: Could not connect to Complaints DB: {e}. "
              "Complaints functionality will be disabled or fail at runtime.")


async def get_db_session() -> AsyncGenerator[AsyncSession, None]:
    _, factory = _get_engine()
    if factory is None:
        raise RuntimeError(
            "PostgreSQL is not configured. Set PG_HOST, PG_USER, PG_PASSWORD, PG_DATABASE."
        )
    async with factory() as session:
        yield session


# ---------------------------------------------------------------------------
# CRUD
# ---------------------------------------------------------------------------


async def register_complaint(
    session: AsyncSession,
    *,
    name: str,
    contact: str,
    category: str,
    complaint_text: str,
) -> Complaint:
    complaint = Complaint(  # type: ignore[call-arg]
        name=name,
        contact=contact,
        category=category,
        complaint_text=complaint_text,
    )
    session.add(complaint)
    await session.commit()
    await session.refresh(complaint)
    return complaint


async def get_all_complaints(session: AsyncSession) -> list[Complaint]:
    result = await session.execute(
        select(Complaint).order_by(Complaint.created_at.desc())
    )
    return list(result.scalars().all())


async def get_complaint_by_id(
    session: AsyncSession, complaint_id: int
) -> Complaint | None:
    return await session.get(Complaint, complaint_id)

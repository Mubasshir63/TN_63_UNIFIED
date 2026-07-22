from datetime import datetime
from fastapi import (
    FastAPI,
    BackgroundTasks,
    File,
    UploadFile,
    Request,
    Depends,
    HTTPException,
    Form,
)
import numpy as np
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import (
    JSONResponse,
    FileResponse,
    StreamingResponse,
    HTMLResponse,
)
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.docs import get_swagger_ui_html
from contextlib import asynccontextmanager, suppress
from pydantic import BaseModel, ConfigDict
import os
import uuid
import asyncio
import time
import traceback
from pathlib import Path
from sqlalchemy.ext.asyncio import AsyncSession

from .translation.nllb_translator import preload_model as preload_nllb
from .pipelines.multilingual_pipeline import multilingual_chat, preload_rag_system
from .language.detector import detect_language, SUPPORTED_LANGS
from .speech.stt import speech_to_text, preload_model as preload_whisper
from .speech.tts import text_to_speech
from .speech.verification import get_audio_embedding, verify_speaker
from .database import get_stats, init_db
from .complaints_db import (
    get_db_session,
    register_complaint as register_complaint_record,
    get_all_complaints as get_all_complaint_records,
    get_complaint_by_id as get_complaint_record_by_id,
    init_complaints_db,
)
from .kafka.producer import kafka_producer
from . import config

# --------------------
# Concurrency Controls
# --------------------

sem_transcription: asyncio.Semaphore | None = None
sem_tts: asyncio.Semaphore | None = None


def get_sem_transcription() -> asyncio.Semaphore:
    global sem_transcription
    if sem_transcription is None:
        sem_transcription = asyncio.Semaphore(config.MAX_CONCURRENT_TRANSCRIPTIONS)
    return sem_transcription


def get_sem_tts() -> asyncio.Semaphore:
    global sem_tts
    if sem_tts is None:
        sem_tts = asyncio.Semaphore(config.MAX_CONCURRENT_TTS)
    return sem_tts


# --------------------
# Lifespan
# --------------------


@asynccontextmanager
async def lifespan(app: FastAPI):
    # ── Startup ──────────────────────────────────────────────
    print("GovUnified backend starting...")

    # Databases
    await init_db()
    await init_complaints_db()

    # Concurrency semaphores
    get_sem_transcription()
    get_sem_tts()
    print("Concurrency controls initialized.")

    # Pre-warm all heavy models so the first request is fast
    loop = asyncio.get_event_loop()
    await loop.run_in_executor(None, preload_whisper)
    await loop.run_in_executor(None, preload_nllb)
    await loop.run_in_executor(None, preload_rag_system)

    # Kafka producer
    await kafka_producer.start()

    yield

    # ── Shutdown ─────────────────────────────────────────────
    await kafka_producer.stop()
    print("Shutting down.")


app = FastAPI(
    title="GovUnified AI Service",
    description="Multilingual Voice Enabled Chatbot API",
    version="1.2",
    lifespan=lifespan,
    # Disable built-in docs so we can serve our custom ones
    docs_url=None,
    redoc_url=None,
)

# ── CORS (required for the test frontend) ─────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Transcript"],
)


# ── Custom Swagger UI with audio player injection ──────────────────────────
_SWAGGER_AUDIO_JS = """
<script>
// Inject an <audio> player whenever Swagger receives an audio/wav response.
(function patchSwagger() {
  const _fetch = window.fetch;
  window.fetch = async function(...args) {
    const res = await _fetch(...args);
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('audio/')) {
      const clone = res.clone();
      const blob = await clone.blob();
      const url  = URL.createObjectURL(blob);
      // Show a floating player
      let player = document.getElementById('__gov_audio_player');
      if (!player) {
        player = document.createElement('div');
        player.id = '__gov_audio_player';
        player.style.cssText = [
          'position:fixed','bottom:24px','right:24px','z-index:99999',
          'background:#1b1b1f','border-radius:12px','padding:12px 16px',
          'box-shadow:0 4px 24px rgba(0,0,0,.5)','color:#fff',
          'font-family:sans-serif','font-size:13px',
        ].join(';');
        player.innerHTML = '<b>&#127925 Voice Response</b><br/><audio id="__gov_audio" controls style="margin-top:8px;display:block"></audio>';
        document.body.appendChild(player);
      }
      document.getElementById('__gov_audio').src = url;
    }
    return res;
  };
})();
</script>
"""


@app.get("/docs", include_in_schema=False)
async def custom_swagger_ui():
    html = get_swagger_ui_html(
        openapi_url="/openapi.json",
        title="GovUnified API",
        swagger_js_url="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui-bundle.js",
        swagger_css_url="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui.css",
    )
    # Inject audio-player script just before </body>
    patched = html.body.decode().replace("</body>", f"{_SWAGGER_AUDIO_JS}</body>")
    return HTMLResponse(content=patched)


# --------------------
# Global Exception Handler
# --------------------


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    print(f"Global Error: {traceback.format_exc()}")
    return JSONResponse(
        status_code=500,
        content={
            "error": str(exc),
            "traceback": traceback.format_exc(),
            "type": "GlobalExceptionHandler",
        },
    )


# --------------------
# Request / Response Models
# --------------------


class TextRequest(BaseModel):
    text: str


class ComplaintRequest(BaseModel):
    name: str
    contact: str
    category: str
    complaint_text: str


class ComplaintResponse(BaseModel):
    id: int
    name: str
    contact: str
    category: str
    complaint_text: str
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# --------------------
# Statistics API
# --------------------


@app.get("/stats")
async def root():
    stats = await get_stats()
    return {"status": "AI service running", "stats": stats}


# --------------------
# Complaint APIs
# --------------------


@app.post("/register-complaint", response_model=ComplaintResponse, status_code=201)
async def register_complaint(
    request: ComplaintRequest,
    background_tasks: BackgroundTasks,
    session: AsyncSession = Depends(get_db_session),
):
    complaint = await register_complaint_record(
        session,
        name=request.name,
        contact=request.contact,
        category=request.category,
        complaint_text=request.complaint_text,
    )

    background_tasks.add_task(
        kafka_producer.send_event,
        "govunified.complaints",
        {
            "complaint_id": complaint.id,
            "name": complaint.name,
            "category": complaint.category,
            "complaint_text": complaint.complaint_text,
            "status": complaint.status,
        },
        event_type="complaint_registered",
    )

    return ComplaintResponse.model_validate(complaint)


@app.get("/complaints", response_model=list[ComplaintResponse])
async def get_complaints(session: AsyncSession = Depends(get_db_session)):
    complaints = await get_all_complaint_records(session)
    return [ComplaintResponse.model_validate(item) for item in complaints]


@app.get("/complaints/{id}", response_model=ComplaintResponse)
async def get_complaint(id: int, session: AsyncSession = Depends(get_db_session)):
    complaint = await get_complaint_record_by_id(session, id)
    if complaint is None:
        raise HTTPException(status_code=404, detail="Complaint not found")
    return ComplaintResponse.model_validate(complaint)


# --------------------
# Language Detection API
# --------------------


@app.post("/detect-language")
def detect_lang(request: TextRequest):
    lang_code = detect_language(request.text)
    return {
        "language_code": lang_code,
        "language_name": SUPPORTED_LANGS.get(lang_code, "Unknown"),
    }


# --------------------
# Translation API
# --------------------


class TranslateRequest(BaseModel):
    text: str
    source_lang: str
    target_lang: str


@app.post("/translate")
def translate_api(request: TranslateRequest):
    from .translation.nllb_translator import translate_text

    translated = translate_text(
        text=request.text,
        source_lang=request.source_lang,
        target_lang=request.target_lang,
    )
    return {"original_text": request.text, "translated_text": translated}


# --------------------
# Multilingual Chat API
# --------------------


@app.post("/chat")
async def chat_api(request: TextRequest, background_tasks: BackgroundTasks):
    start_time = time.time()

    # multilingual_chat is synchronous — run it in a thread
    result = await run_in_threadpool(multilingual_chat, request.text)
    response_stream = result["response_stream"]

    async def response_streamer():
        full_response_parts: list[str] = []
        try:
            async for chunk in response_stream:
                full_response_parts.append(chunk)
                yield chunk
        finally:
            # Publish to Kafka after the stream is fully consumed
            full_response = "".join(full_response_parts)
            latency = (time.time() - start_time) * 1000
            background_tasks.add_task(
                kafka_producer.send_event,
                "govunified.chat",
                {
                    "user_text": request.text,
                    "input_language": result.get("input_language", "unknown"),
                    "english_query": result.get("english_query", ""),
                    "response": full_response,
                    "latency_ms": latency,
                },
                event_type="chat_response",
            )

    return StreamingResponse(response_streamer(), media_type="text/event-stream")


# --------------------
# Voice Request Helper
# --------------------


def _make_temp_paths(filename: str | None) -> tuple[str, str]:
    """Return (input_path, output_path) using a UUID prefix to avoid collisions."""
    uid = uuid.uuid4().hex
    safe_name = os.path.basename(filename or "input.wav")
    return f"tmp_{uid}_{safe_name}", f"tmp_{uid}_response.wav"


async def process_voice_request(
    file: UploadFile,
    *,
    generate_tts: bool,
    endpoint_type: str,
    background_tasks: BackgroundTasks,
) -> dict:  # type: ignore[return]
    start_time = time.time()
    input_audio_path, output_audio_path = _make_temp_paths(file.filename)

    try:
        # Save uploaded audio (sync I/O — fast enough, file is already in memory)
        with open(input_audio_path, "wb") as buf:
            buf.write(await file.read())

        # ── Speech-to-Text ──────────────────────────────────
        async with get_sem_transcription():
            print(f"Processing audio: {input_audio_path}")
            text, stt_lang = await run_in_threadpool(
                speech_to_text, input_audio_path, True
            )
            print(f"Transcription ({stt_lang}): {text!r}")

        # ── Multilingual Chat ───────────────────────────────
        result = await run_in_threadpool(multilingual_chat, text, stt_lang)
        final_text_parts: list[str] = []
        async for chunk in result["response_stream"]:
            final_text_parts.append(chunk)
        final_text = "".join(final_text_parts)

        detected_language = result.get("input_language", stt_lang)
        audio_path: str | None = None

        # ── Text-to-Speech ──────────────────────────────────
        if generate_tts:
            async with get_sem_tts():
                audio_path = await text_to_speech(
                    final_text,
                    input_audio_path,
                    output_audio_path,
                    lang=detected_language,
                )

        latency = (time.time() - start_time) * 1000
        background_tasks.add_task(
            kafka_producer.send_event,
            "govunified.voice",
            {
                "transcript": text,
                "stt_language": stt_lang,
                "detected_language": detected_language,
                "response": final_text,
                "endpoint_type": endpoint_type,
                "tts_generated": generate_tts,
                "latency_ms": latency,
            },
            event_type=endpoint_type,
        )

        return {
            "transcript": text,
            "final_text": final_text,
            "language": detected_language,
            "audio_path": audio_path,
        }

    finally:
        # Always clean up the input temp file
        _safe_delete(input_audio_path)


def _safe_delete(path: str) -> None:
    with suppress(Exception):
        if path and os.path.exists(path):
            os.remove(path)


# --------------------
# Voice Authentication APIs
# --------------------


@app.post("/voice-enroll")
async def voice_enroll(
    user_id: str = Form(...),
    file: UploadFile = File(...)
):
    try:
        # Create temp path for processing
        input_audio_path, _ = _make_temp_paths(file.filename)
        with open(input_audio_path, "wb") as buf:
            buf.write(await file.read())

        # Extract speaker embedding
        embedding = await run_in_threadpool(get_audio_embedding, input_audio_path)

        # Save embedding profile
        embeddings_dir = Path(__file__).parent / "data" / "voice_embeddings"
        embeddings_dir.mkdir(parents=True, exist_ok=True)
        profile_path = embeddings_dir / f"{user_id}.npy"
        np.save(profile_path, embedding)

        _safe_delete(input_audio_path)
        return {"status": "enrolled", "user_id": user_id}
    except Exception as e:
        print(f"Voice Enroll AI Error: {traceback.format_exc()}")
        return JSONResponse(
            status_code=500,
            content={"error": str(e), "traceback": traceback.format_exc()},
        )


@app.post("/voice-verify")
async def voice_verify(
    user_id: str = Form(...),
    file: UploadFile = File(...)
):
    try:
        # Check if voice profile exists
        embeddings_dir = Path(__file__).parent / "data" / "voice_embeddings"
        profile_path = embeddings_dir / f"{user_id}.npy"
        if not profile_path.exists():
            raise HTTPException(status_code=400, detail="Voice profile not enrolled for this user")

        # Create temp path for processing
        input_audio_path, _ = _make_temp_paths(file.filename)
        with open(input_audio_path, "wb") as buf:
            buf.write(await file.read())

        # Extract test speaker embedding
        test_embedding = await run_in_threadpool(get_audio_embedding, input_audio_path)

        # Load enrolled embedding
        enrolled_embedding = np.load(profile_path)

        # Verify similarity
        verified, confidence = verify_speaker(enrolled_embedding, test_embedding)

        _safe_delete(input_audio_path)
        return {"verified": verified, "confidence": confidence, "user_id": user_id}
    except HTTPException as he:
        raise he
    except Exception as e:
        print(f"Voice Verify AI Error: {traceback.format_exc()}")
        return JSONResponse(
            status_code=500,
            content={"error": str(e), "traceback": traceback.format_exc()},
        )


# --------------------
# Voice-to-Text API
# --------------------


@app.post("/voice-to-text")
async def voice_to_text(
    background_tasks: BackgroundTasks, file: UploadFile = File(...)
):
    try:
        result = await process_voice_request(
            file,
            generate_tts=False,
            endpoint_type="voice_to_text",
            background_tasks=background_tasks,
        )
        return {
            "transcript": result["transcript"],
            "final_text": result["final_text"],
            "language": result["language"],
        }
    except Exception as e:
        print(f"Voice-to-Text Error: {traceback.format_exc()}")
        return JSONResponse(
            status_code=500,
            content={"error": str(e), "traceback": traceback.format_exc()},
        )


# --------------------
# Voice-to-Voice API
# --------------------


@app.post("/voice-to-voice")
async def voice_to_voice(
    background_tasks: BackgroundTasks, file: UploadFile = File(...)
):
    try:
        result = await process_voice_request(
            file,
            generate_tts=True,
            endpoint_type="voice_to_voice",
            background_tasks=background_tasks,
        )
        audio_path = result.get("audio_path")
        if not audio_path:
            raise RuntimeError("TTS audio was not generated. Check server logs.")

        # Schedule output WAV deletion after the response is fully sent
        background_tasks.add_task(_safe_delete, audio_path)

        # URL-encode so Tamil/Hindi characters survive as ASCII in the HTTP header.
        # The frontend decodes with decodeURIComponent().
        from urllib.parse import quote as _url_quote
        encoded_reply = _url_quote(result.get("final_text", ""), safe=" .,?!-")
        return FileResponse(
            audio_path,
            media_type="audio/wav",
            filename=os.path.basename(audio_path),
            headers={"X-Transcript": encoded_reply[:500]},  # type: ignore[index]
        )
    except Exception as e:
        print(f"Voice-to-Voice Error: {traceback.format_exc()}")
        return JSONResponse(
            status_code=500,
            content={"error": str(e), "traceback": traceback.format_exc()},
        )


# ─── Serve Frontend (Last Priority) ─────────────────────────

_frontend_path = Path(__file__).parent.parent / "frontend"
if _frontend_path.exists():
    # Mounting at "/" handles index.html and assets like CSS/JS
    app.mount("/", StaticFiles(directory=str(_frontend_path), html=True), name="frontend")
else:
    print(f"WARNING: Frontend folder not found at {_frontend_path}")

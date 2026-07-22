import os
import asyncio
import traceback

# Primary: Edge-TTS (Neural, Online)
try:
    import edge_tts

    HAS_EDGE = True
    print("DEBUG: edge_tts imported successfully.")
except ImportError as e:
    HAS_EDGE = False
    print(f"DEBUG: edge_tts import failed: {e}")
except Exception as e:
    HAS_EDGE = False
    print(f"DEBUG: edge_tts import crashed: {e}")

# Fallback: pyttsx3 (Offline)
try:
    import pyttsx3

    HAS_OFFLINE = True
    print("DEBUG: pyttsx3 imported successfully.")
except ImportError as e:
    HAS_OFFLINE = False
    print(f"DEBUG: pyttsx3 import failed: {e}. Offline TTS will be disabled.")
except Exception as e:
    HAS_OFFLINE = False
    print(f"DEBUG: pyttsx3 import crashed: {e}")


# Voice Mapping for Edge-TTS
VOICE_MAP = {
    "en": "en-US-ChristopherNeural",
    "ta": "ta-IN-PallaviNeural",
    "hi": "hi-IN-SwaraNeural",
}

# Edge-TTS timeout in seconds — fail fast and fall back to offline
_EDGE_TTS_TIMEOUT = 10.0


async def generate_edge_audio(text: str, output_path: str, lang: str = "en") -> bool:
    """Generate audio using Edge-TTS (Microsoft Azure Neural Voice)."""
    if not HAS_EDGE:
        return False

    try:
        voice = VOICE_MAP.get(lang, "en-US-ChristopherNeural")
        print(f"Edge-TTS using voice: {voice} for lang: {lang}")
        communicate = edge_tts.Communicate(text, voice)
        await asyncio.wait_for(communicate.save(output_path), timeout=_EDGE_TTS_TIMEOUT)
        return True
    except asyncio.TimeoutError:
        print(f"DEBUG: Edge-TTS timed out after {_EDGE_TTS_TIMEOUT}s")
        return False
    except Exception as e:
        print(f"DEBUG: Edge-TTS failed with error: {e}")
        traceback.print_exc()
        return False


def _run_pyttsx3(text: str, output_path: str) -> bool:
    """Run pyttsx3 synchronously — intended to be called from a thread executor."""
    if not HAS_OFFLINE:
        return False
    try:
        engine = pyttsx3.init()
        engine.save_to_file(text, output_path)
        engine.runAndWait()
        # Guard against engines that leave the loop running
        if hasattr(engine, "_inLoop") and engine._inLoop:
            engine.endLoop()
        return True
    except Exception as e:
        print(f"DEBUG: Offline TTS failed with error: {e}")
        traceback.print_exc()
        return False


async def generate_offline_audio(text: str, output_path: str) -> bool:
    """Run pyttsx3 in a thread so it doesn't block the async event loop."""
    loop = asyncio.get_event_loop()
    return await loop.run_in_executor(None, _run_pyttsx3, text, output_path)


async def text_to_speech(
    text: str,
    input_audio_path: str,
    output_path: str = "response.wav",
    lang: str = "en",
) -> str | None:
    """
    Convert *text* to speech and save to *output_path*.

    Returns the output path on success, or None if all TTS backends fail.
    """
    # Clean up any previous file at the target path
    if os.path.exists(output_path):
        try:
            os.remove(output_path)
        except OSError:
            pass

    print(f"Generating TTS for ({lang}): {text[:80]}...")  # type: ignore[index]

    # 1. Try Edge-TTS (best quality, multilingual)
    success = await generate_edge_audio(text, output_path, lang)

    # 2. Offline fallback
    if not success:
        print("Falling back to Offline TTS (pyttsx3)...")
        success = await generate_offline_audio(text, output_path)

    # 3. Validate output
    if (
        not success
        or not os.path.exists(output_path)
        or os.path.getsize(output_path) < 100
    ):
        print("TTS Total Failure: Response file missing or too small.")
        return None

    print(f"TTS Generated: {os.path.getsize(output_path)} bytes → {output_path}")
    return output_path

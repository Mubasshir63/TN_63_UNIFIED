import whisper
from typing import Union

print("Lazy loading Whisper model wrapper...")

# Global model variable
_model = None


def get_model():
    global _model
    if _model is None:
        print("Loading Whisper model (base)...")
        _model = whisper.load_model("base")
        print("Whisper model loaded.")
    return _model


def preload_model():
    """Eagerly load the Whisper model — call this at app startup."""
    get_model()


def normalize_whisper_lang(lang: str) -> str:
    """
    Normalize Whisper language output to service-supported codes.
    """
    if not lang:
        return "en"

    lang = lang.lower()
    if lang.startswith("hi"):
        return "hi"
    if lang.startswith("ta"):
        return "ta"
    return "en"


def speech_to_text(
    audio_path: str, return_language: bool = False
) -> Union[str, tuple[str, str]]:
    """
    Converts speech audio to text.
    Supports Tamil, Hindi, English automatically.
    """
    import shutil

    if not shutil.which("ffmpeg"):
        raise RuntimeError(
            "FFmpeg is missing. Please install FFmpeg to use Voice Chat."
        )

    try:
        model = get_model()
        # Use fp16=False for CPU compatibility; task='transcribe' keeps original language
        result = model.transcribe(audio_path, fp16=False, task="transcribe")
        text = result.get("text", "").strip()
        detected_lang = normalize_whisper_lang(result.get("language", "en"))

        if return_language:
            return text, detected_lang

        return text
    except Exception as e:
        print(f"STT Error: {e}")
        if "ffmpeg" in str(e).lower():
            raise RuntimeError(
                "FFmpeg error during transcription. Verify installation."
            )
        raise

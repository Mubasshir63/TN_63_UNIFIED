from langdetect import detect

SUPPORTED_LANGS = {"en": "English", "ta": "Tamil", "hi": "Hindi"}


COMMON_GREETINGS = {"hi", "hello", "hey", "namaste", "vanakkam"}


def detect_language(text: str) -> str:
    """
    Detect input language.
    Returns: language code (en, ta, hi) or 'unsupported'
    """
    cleaned_text = text.strip().lower()

    # 1. Check common greetings first
    if cleaned_text in COMMON_GREETINGS:
        # Map greetings to their likely language
        if cleaned_text in {"namaste"}:
            return "hi"
        if cleaned_text in {"vanakkam"}:
            return "ta"
        return "en"

    # 2. Heuristic: If it's mostly ASCII, it's likely English for our purposes
    # especially if it's short.
    try:
        text.encode("ascii")
        is_ascii = True
    except UnicodeEncodeError:
        is_ascii = False

    # Only skip langdetect for very short 1–4 char tokens ("ok", "hi", "bye" etc.).
    # Longer ASCII text can legitimately be a transliterated Tamil/Hindi query.
    if is_ascii and len(cleaned_text) <= 4:
        return "en"

    try:
        lang = detect(text)
    except Exception:
        lang = "en"

    if lang not in SUPPORTED_LANGS:
        return "unsupported"

    return lang

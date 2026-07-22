import re
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

MODEL_NAME = "facebook/nllb-200-distilled-600M"


print("NLLB Translation Model wrapper ready (lazy load).")

tokenizer = None
model = None


def get_nllb_model():
    global tokenizer, model
    if tokenizer is None or model is None:
        print("Loading NLLB Translation Model (Lazy)...")
        tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
        model = AutoModelForSeq2SeqLM.from_pretrained(MODEL_NAME)
        print("NLLB Model Loaded Successfully")
    return tokenizer, model


def preload_model():
    """Eagerly load the NLLB model — call this at app startup."""
    get_nllb_model()


LANG_CODE_MAP = {"en": "eng_Latn", "ta": "tam_Taml", "hi": "hin_Deva"}


def translate_text(text: str, source_lang: str, target_lang: str) -> str:
    if source_lang == target_lang:
        return text

    tokenizer, model = get_nllb_model()

    src_code = LANG_CODE_MAP[source_lang]
    tgt_code = LANG_CODE_MAP[target_lang]

    tokenizer.src_lang = src_code
    tgt_lang_id = tokenizer.convert_tokens_to_ids(tgt_code)

    # Split into sentences to prevent NLLB-600M from dropping later context
    parts = re.split(r'([.।!?\n])', text)
    sentences = []
    current = ""
    for p in parts:
        current += p
        if re.match(r'[.।!?\n]', p):
            sentences.append(current.strip())
            current = ""
    if current.strip():
        sentences.append(current.strip())

    translated_pieces = []
    for sentence in sentences:
        if not sentence:
            continue
        
        inputs = tokenizer(sentence, return_tensors="pt")
        translated_tokens = model.generate(
            **inputs, forced_bos_token_id=tgt_lang_id, max_length=512
        )
        translated_pieces.append(
            tokenizer.decode(translated_tokens[0], skip_special_tokens=True)
        )

    return " ".join(translated_pieces)

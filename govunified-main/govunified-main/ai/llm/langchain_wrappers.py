from langchain_ollama import ChatOllama

from ..config import OLLAMA_BASE_URL

MODEL_NAME = "qwen2.5:3b"


def get_ollama_llm():
    """
    Returns a configured ChatOllama instance optimised for streaming.

    num_predict raised from 64 → 512 so responses are never truncated.
    StreamingStdOutCallbackHandler removed — it logs every token to stdout,
    adding unnecessary I/O overhead.
    """
    return ChatOllama(
        base_url=OLLAMA_BASE_URL,
        model=MODEL_NAME,
        temperature=0.3,
        num_predict=512,
        streaming=True,
    )

from ..language.detector import detect_language, SUPPORTED_LANGS
from ..translation.nllb_translator import translate_text
from ..llm.langchain_wrappers import get_ollama_llm

from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

from ..rag.indexer import VectorIndex
from ..rag.retriever import Retriever

DATA_PATH = "data"

# Lazy-loaded globals
_retriever = None
_llm = None

# How close a result must be (L2 distance) to be used as primary context
CONFIDENCE_THRESHOLD = 0.6
# How many top chunks to retrieve
_TOP_K = 3


def get_rag_system():
    global _retriever, _llm

    if _retriever is None or _llm is None:
        vector_index = VectorIndex()
        vector_index.build_index(DATA_PATH)

        _retriever = Retriever(vector_index.get_index(), vector_index.get_documents())
        _llm = get_ollama_llm()

    return _retriever, _llm


def preload_rag_system():
    """Eagerly initialise the RAG system at startup — avoids cold-start latency."""
    print("Pre-loading RAG system (FAISS index + LLM)...")
    get_rag_system()
    print("RAG system preloaded.")


def _resolve_input_language(user_text: str, source_lang: str | None = None) -> str:
    """
    Prefer caller-provided language when trusted (voice STT path),
    otherwise run text language detection.
    """
    if source_lang:
        normalized = source_lang.lower()
        if normalized in SUPPORTED_LANGS:
            return normalized

    return detect_language(user_text)


def multilingual_chat(user_text: str, source_lang: str | None = None) -> dict:
    # -----------------------------
    # 1. Detect language
    # -----------------------------
    detected_lang = _resolve_input_language(user_text, source_lang)

    if detected_lang == "unsupported":

        async def unsupported_lang_stream():
            yield (
                "I'm sorry, I currently only support English, Hindi, and Tamil. "
                "Please try again in one of these languages."
            )

        return {
            "input_language": "unsupported",
            "english_query": user_text,
            "matched_pages": [],
            "response_stream": unsupported_lang_stream(),
        }

    retriever, llm = get_rag_system()

    needs_translation = detected_lang != "en"

    # -----------------------------
    # 2. Translate input if needed
    # -----------------------------
    if needs_translation:
        english_input = translate_text(
            text=user_text, source_lang=detected_lang, target_lang="en"
        )
    else:
        english_input = user_text

    # -----------------------------
    # 3. Retrieve documents (with distance)
    # -----------------------------
    retrieved = retriever.search(english_input, top_k=_TOP_K)

    # -----------------------------
    # 4. Build context string
    # -----------------------------
    if retrieved and retrieved[0]["distance"] < CONFIDENCE_THRESHOLD:
        # Best match is confident — use only top result to stay focused
        context_str = retrieved[0]["doc"]["content"]
    elif retrieved:
        # Use all retrieved chunks combined
        context_str = "\n\n".join(r["doc"].get("content", "") for r in retrieved)
    else:
        context_str = "No specific information found in the knowledge base."

    # For languages where the LLM cannot produce native output reliably (e.g. Tamil),
    # we instruct it to respond in English and post-translate via NLLB.
    # Hindi is handled natively by the LLM itself.
    llm_uses_english_internally = detected_lang == "ta"
    llm_target_lang = "English" if llm_uses_english_internally else SUPPORTED_LANGS.get(detected_lang, "English")

    system_template = """You are a knowledgeable and helpful government guide for the "GovUnified" portal.
Your goal is to assist citizens with various government services including:
1. Aadhaar Services (update, retrieval, etc.)
2. Complaint Registration and Tracking
3. Municipal Services
4. Police Assistance
5. Ration Card Services
6. Reporting Road and Drainage issues

Use the provided Context to answer the user's question.
If the context contains steps or instructions, provide those steps clearly and sequentially.
If the user says "Hi" or greets you, provide a warm welcome and briefly mention the range of services you can help with (Aadhaar, Complaints, Municipal, Police, Ration Card, etc.).
Do NOT default to "contact support" unless the Context genuinely does not contain the answer.
IMPORTANT: You MUST reply directly in {target_lang}. Do not mix languages.

Context:
{context}
"""
    human_template = "{question}"

    prompt_template = ChatPromptTemplate.from_messages(
        [
            ("system", system_template),
            ("human", human_template),
        ]
    )

    chain = prompt_template | llm | StrOutputParser()

    async def response_stream():
        try:
            if llm_uses_english_internally:
                # For Tamil: collect the full English LLM response, then translate it to Tamil
                english_parts: list[str] = []
                async for chunk in chain.astream(
                    {
                        "context": context_str,
                        "question": english_input,
                        "target_lang": llm_target_lang,
                    }
                ):
                    english_parts.append(chunk)

                english_response = "".join(english_parts).strip()
                print(f"LLM English response for translation: {english_response[:120]}...")  # type: ignore[index]

                # Translate full response to Tamil via NLLB
                yield translate_text(
                    text=english_response,
                    source_lang="en",
                    target_lang="ta",
                )
            else:
                # For Hindi/English: stream the LLM output directly
                # Pass the original user_text so the context (like "street lights" vs "railway") 
                # isn't lost or mistranslated from English, preventing hallucination.
                async for chunk in chain.astream(
                    {
                        "context": context_str,
                        "question": user_text,
                        "target_lang": llm_target_lang,
                    }
                ):
                    yield chunk
        except Exception as e:
            import traceback
            print(f"Streaming error: {e}")
            traceback.print_exc()
            if context_str and context_str != "No specific information found in the knowledge base.":
                yield f"\n\n[Local RAG Fallback] I could not reach the AI model, but here is what the official documentation says:\n\n{context_str}"
            else:
                yield "I'm sorry, I'm currently unable to reach the AI brain. Please verify that the Ollama service is active."

    return {
        "input_language": detected_lang,
        "english_query": english_input,
        "matched_pages": [r["doc"] for r in retrieved] if retrieved else [],
        "response_stream": response_stream(),
    }

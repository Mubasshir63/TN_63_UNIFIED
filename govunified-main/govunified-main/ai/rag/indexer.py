import os
import faiss
import numpy as np
from pypdf import PdfReader

from .embedder import generate_embedding

# Target word count per chunk — smaller chunks = more precise retrieval
_CHUNK_WORDS = 200


class VectorIndex:
    def __init__(self):
        self.index = None
        self.documents = []

    def _chunk_text(self, text: str, title: str) -> list[dict]:
        """Split *text* into overlapping word-level chunks for better retrieval."""
        words = text.split()
        chunks = []
        step = _CHUNK_WORDS  # no overlap to keep it simple; add overlap if needed
        for i in range(0, len(words), step):
            chunk_words = words[i : i + step]  # type: ignore[index]
            if not chunk_words:
                continue
            chunks.append(
                {
                    "title": title,
                    "content": " ".join(chunk_words),
                    "chunk_index": i // step,
                }
            )
        return chunks

    def load_pdfs(self, data_folder: str) -> list[dict]:
        pages = []
        if not os.path.isdir(data_folder):
            print(
                f"WARNING: data folder '{data_folder}' not found — RAG context will be empty."
            )
            return pages

        for file in sorted(os.listdir(data_folder)):
            if not file.lower().endswith(".pdf"):
                continue
            pdf_path = os.path.join(data_folder, file)
            try:
                reader = PdfReader(pdf_path)
                full_text = "\n".join(
                    page.extract_text() or "" for page in reader.pages
                )
                # Chunk the full document text
                chunks = self._chunk_text(full_text, file)
                pages.extend(chunks)
                print(f"Loaded '{file}' → {len(chunks)} chunks")
            except Exception as e:
                print(f"WARNING: Could not read '{file}': {e}")

        return pages

    def build_index(self, data_folder: str):
        pages = self.load_pdfs(data_folder)

        if not pages:
            print(
                "WARNING: No PDF content found. Creating empty FAISS index. "
                "Responses will rely entirely on the LLM."
            )
            # Create a minimal 1-dim index as a placeholder
            self.index = faiss.IndexFlatL2(384)
            return

        vectors = []
        for page in pages:
            embedding = generate_embedding(page["content"])
            vectors.append(embedding)
            self.documents.append(page)

        vectors_np = np.array(vectors, dtype="float32")
        dim = vectors_np.shape[1]
        self.index = faiss.IndexFlatL2(dim)
        assert self.index is not None
        self.index.add(vectors_np)

        print(
            f"FAISS index built from {len(pages)} chunks "
            f"({dim}-dim) across PDFs in '{data_folder}'"
        )

    def get_index(self):
        return self.index

    def get_documents(self):
        return self.documents

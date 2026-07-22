from sentence_transformers import SentenceTransformer 


print("Lazy loading embedding model wrapper...")

_model = None

def get_embedding_model():
    global _model
    if _model is None:
        print("Loading embedding model...")
        _model = SentenceTransformer("all-MiniLM-L6-v2")
        print("Embedding model loaded")
    return _model


def generate_embedding(text: str):
    model = get_embedding_model()
    return model.encode(text)

import numpy as np
from .embedder import generate_embedding


class Retriever:

    def __init__(self, index, documents):
        self.index = index
        self.documents = documents

    def search(self, query: str, top_k=2):
        query_vec = generate_embedding(query)
        query_vec = np.array([query_vec]).astype("float32")

        distances, indices = self.index.search(query_vec, top_k)

        results = []
        for i, idx in enumerate(indices[0]):
            results.append({
                "doc": self.documents[idx],
                "distance": distances[0][i]
            })
        return results


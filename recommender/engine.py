"""Content-based recommendations: TF-IDF vectors compared by cosine similarity."""

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import linear_kernel


def product_text(product: dict) -> str:
    fields = ("title", "category", "description")
    return " ".join(str(product.get(field) or "") for field in fields)


class Engine:
    """An in-memory index over one snapshot of the product catalog."""

    def __init__(self, products: list[dict]):
        self.products = products
        self.index = {str(p["_id"]): row for row, p in enumerate(products)}
        self.matrix = None

        if products:
            try:
                # Rows are L2-normalised, so a dot product is the cosine similarity
                self.matrix = TfidfVectorizer(stop_words="english").fit_transform(
                    product_text(p) for p in products
                )
            except ValueError:
                # Raised when no product contains a usable word
                self.matrix = None

    def __contains__(self, product_id: str) -> bool:
        return product_id in self.index

    def similar(self, product_id: str, limit: int) -> list[dict]:
        return self.recommend([product_id], limit)

    def recommend(self, product_ids: list[str], limit: int) -> list[dict]:
        """Rank other products against the average vector of the given ones.

        Unknown ids are ignored. Products that share no words are left out.
        """
        rows = sorted({self.index[i] for i in product_ids if i in self.index})

        if not rows or self.matrix is None:
            return []

        profile = np.asarray(self.matrix[rows].mean(axis=0))
        length = np.linalg.norm(profile)

        if length == 0:
            return []

        scores = linear_kernel(profile / length, self.matrix).ravel()
        scores[rows] = 0

        best = np.argsort(-scores, kind="stable")[:limit]
        return [self._result(row, scores[row]) for row in best if scores[row] > 0]

    def _result(self, row: int, score: float) -> dict:
        product = self.products[row]
        return {
            "id": str(product["_id"]),
            "title": product.get("title"),
            "category": product.get("category"),
            "score": round(float(score), 4),
        }

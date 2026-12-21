"""ShopSphere recommender API. Vercel and uvicorn both load "app" from this file."""

import logging
import os
import secrets
import threading
import time
from pathlib import Path
from typing import Annotated

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, Header, HTTPException, Query
from pydantic import BaseModel, Field
from pymongo import MongoClient
from pymongo.errors import PyMongoError

from engine import Engine

# Local development only: the file does not exist on Vercel
load_dotenv(Path(__file__).parent / ".env")

REBUILD_AFTER_SECONDS = 5 * 60

logger = logging.getLogger("recommender")

_lock = threading.Lock()
_client: MongoClient | None = None
_engine: Engine | None = None
_built_at = 0.0


def get_collection():
    """The products collection. The client is created once and then reused."""
    global _client

    if _client is None:
        uri = os.environ.get("MONGO_URI")

        if not uri:
            raise RuntimeError("MONGO_URI is not set")

        _client = MongoClient(
            uri,
            # Shorter than the 4 seconds the Node API waits for an answer
            serverSelectionTimeoutMS=3000,
            maxPoolSize=5,
        )

    # "test" is what Mongoose uses when the URI has no database name
    return _client.get_default_database(default="test")["products"]


def count_products() -> int:
    return get_collection().count_documents({})


def load_products() -> list[dict]:
    fields = {"title": 1, "category": 1, "description": 1}
    return list(get_collection().find({}, fields).sort("_id", 1))


def get_engine() -> Engine:
    """The cached engine, rebuilt after 5 minutes or when the count changes."""
    global _engine, _built_at

    with _lock:
        try:
            expired = time.monotonic() - _built_at > REBUILD_AFTER_SECONDS

            if _engine is None or expired or count_products() != len(_engine.products):
                _engine = Engine(load_products())
                _built_at = time.monotonic()
        except (PyMongoError, RuntimeError) as error:
            # Only the type: the message can include database hostnames
            logger.error("Could not read products: %s", type(error).__name__)

            # Slightly old recommendations are better than none
            if _engine is None:
                raise HTTPException(503, "Product data is unavailable") from None

        return _engine


def require_api_key(x_api_key: Annotated[str | None, Header()] = None) -> None:
    expected = os.environ.get("RECOMMENDER_API_KEY", "")

    if not expected:
        logger.error("RECOMMENDER_API_KEY is not set, so every request is refused")

    if not expected or not secrets.compare_digest(
        (x_api_key or "").encode(), expected.encode()
    ):
        raise HTTPException(401, "Invalid or missing API key")


# The interactive docs are off because they would be public
app = FastAPI(
    title="ShopSphere recommender", docs_url=None, redoc_url=None, openapi_url=None
)

Limit = Annotated[int, Query(ge=1, le=50)]
Protected = [Depends(require_api_key)]


class RecommendRequest(BaseModel):
    productIds: list[str] = Field(max_length=200)
    limit: int = Field(default=8, ge=1, le=50)


@app.get("/health")
def health():
    return {"ok": True}


@app.get("/similar/{product_id}", dependencies=Protected)
def similar(product_id: str, limit: Limit = 4):
    engine = get_engine()

    if product_id not in engine:
        raise HTTPException(404, "Product not found")

    return {"productId": product_id, "products": engine.similar(product_id, limit)}


@app.post("/recommend", dependencies=Protected)
def recommend(body: RecommendRequest):
    return {"products": get_engine().recommend(body.productIds, body.limit)}

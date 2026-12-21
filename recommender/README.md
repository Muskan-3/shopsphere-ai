# ShopSphere recommender

A small FastAPI service that suggests products by comparing their text. It only reads the `products` collection. The Node API calls it; browsers never do.

## Run locally

Use Python 3.12 or newer. The commands are for Windows PowerShell:

```powershell
cd recommender
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
cp .env.example .env
```

On Mac and Linux, activate with `source .venv/bin/activate`. Fill in `.env`, then start the service:

```powershell
uvicorn main:app --reload --port 8000
```

Run the tests with `python -m pytest`. They use a fake catalog and need no database.

## Environment variables

| Name | What it is |
| --- | --- |
| `MONGO_URI` | The same database the Node API uses, including the database name. A read-only database user is enough. |
| `RECOMMENDER_API_KEY` | A long random string. The Node API must use the same value. If it is not set, every request is refused. |

## Endpoints

Every endpoint except `/health` needs the header `X-API-Key`. Without the right key the answer is 401.

| Method | Route | What it does |
| --- | --- | --- |
| GET | `/health` | Check that the service is running. It does not check the database. |
| GET | `/similar/{product_id}?limit=4` | The products most similar to one product. 404 for an unknown id. |
| POST | `/recommend` | Body: `{"productIds": ["..."], "limit": 8}`. Averages the vectors of those products and ranks all the others against the result. Unknown ids are ignored. |

Results look like `{"products": [{"id", "title", "category", "score"}]}`, best match first. Products that share no words with the input are left out. `limit` can be 1 to 50.

## How it works

`engine.py` joins each product's title, description and category (repeated 3 times, so that it weighs more) and turns the text into a TF-IDF vector. Cosine similarity between vectors gives the score, and products in the most common category of the input get 0.25 extra, up to a score of 1. The vectors stay in memory and are rebuilt when the number of products changes or after 5 minutes, so an edited description can take up to 5 minutes to count.

## Deploy to Vercel

Create a Vercel project with **Root Directory** `recommender`, and add both environment variables. Vercel finds `app` in `main.py`. The Linux packages take about 290 MB unpacked, under Vercel's 500 MB limit for Python functions.

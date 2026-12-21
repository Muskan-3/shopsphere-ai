# ShopSphere AI

ShopSphere AI is a full-stack e-commerce prototype for browsing and managing an electronics catalog.

- Browse products, search by title or category, and view product details.
- Create an account and sign in. The API uses bcrypt to hash passwords and returns a JWT on login.
- Add products to a cart, save delivery addresses, place orders, and see past orders. Payment is not included.
- See similar products and personal recommendations.
- Add, edit, or delete products from the admin screen.

## Architecture

```text
 Browser
    |
    v
 React + Vite  (frontend/)
    |  HTTPS, JWT in the Authorization header
    v
 Express API  (Backend/) ---- X-API-Key ----> FastAPI recommender  (recommender/)
    |                                                 |
    |  read and write                                 |  read only
    v                                                 v
 +------------------------- MongoDB -------------------------+
```

Only the Express API calls the recommender. If the recommender is missing, down, or takes longer than 4 seconds, the API answers with simple suggestions instead, so the shop keeps working.

## How recommendations work

The recommender joins each product's title, description, and category into one text. The category is repeated 3 times so that it counts more.

- **TF-IDF** turns each text into a vector of word weights. A word counts more when it appears often in that product and rarely in the rest of the catalog, so "camera" says more than "with".
- **Cosine similarity** compares the direction of two vectors. A score of 0 means no words in common, and 1 means the same words in the same proportions.
- **Similar products** are the ones with the highest score against the product being viewed.
- **Recommended for you** averages the vectors of the products a user has viewed, put in the cart, or ordered, and ranks everything else against that average.
- **Category bonus** adds 0.25 to the score of products in the same category, or in the most common category of the user's products.

Limits:

- **It matches words, not meaning.** "Earbuds" and "headphones" are unrelated words to it, and it works best when descriptions are detailed. Products with unusual descriptions get weak matches.
- **Cold start.** A new user with no history gets the newest products in stock. A new product can be recommended at once, because only its text is needed.
- **It does not learn from other shoppers**, so there is no "customers also bought".

Each response has a `source` field: `ml` when the recommender chose the products, or `fallback` when it did not.

## Run locally

Use Node.js 22.13+ in the 22.x series, npm, Python 3.12+, and a running MongoDB instance. Open three terminals from the repository root. The recommender is optional.

### Backend

Create `Backend/.env` with your MongoDB connection string, a JWT secret and the email address of the admin account.

```dotenv
MONGO_URI=mongodb://127.0.0.1:27017/shopsphere
JWT_SECRET=replace-with-a-private-secret
ADMIN_EMAIL=admin@example.com
# Optional: the recommender
RECOMMENDER_URL=http://localhost:8000
RECOMMENDER_API_KEY=use-the-same-value-in-recommender/.env
```

```sh
cd Backend
npm ci
npm run seed
node server.js
```

The optional seed command adds 48 sample products in 8 categories. Rerunning it skips existing products with matching titles. The API runs at `http://localhost:5001`.

### Recommender

Create `recommender/.env` with `MONGO_URI` (the same database as the backend) and `RECOMMENDER_API_KEY`.

```sh
cd recommender
python -m venv .venv
.venv\Scripts\activate        # macOS or Linux: source .venv/bin/activate
pip install -r requirements-dev.txt
uvicorn main:app --reload --port 8000
```

See [recommender/README.md](recommender/README.md) for its endpoints and tests.

### Frontend

```sh
cd frontend
npm ci
npm run dev
```

Open the URL Vite prints, usually `http://localhost:5173`. The home page shows the catalog. Use `/signup` and `/login` for account access, or open `/admin/products` as the admin to manage products.

## Environment variables

| Service | Name | Needed | What it is |
| --- | --- | --- | --- |
| Backend | `MONGO_URI` | Yes | MongoDB connection string, including the database name. The name must be exactly `MONGO_URI`, not `MONGO_URL`. |
| Backend | `JWT_SECRET` | Yes | A long random string. |
| Backend | `ADMIN_EMAIL` | For admin access | The account that gets the admin role. |
| Backend | `CORS_ORIGIN` | In production | Frontend origins allowed to call the API, comma-separated. Without it, browsers block the deployed frontend. |
| Backend | `RECOMMENDER_URL` | For recommendations | Base URL of the recommender. |
| Backend | `RECOMMENDER_API_KEY` | For recommendations | The same value as in the recommender. |
| Recommender | `MONGO_URI` | Yes | The same database as the backend. A read-only database user is enough. |
| Recommender | `RECOMMENDER_API_KEY` | Yes | A long random string. |
| Frontend | `VITE_API_URL` | In production | `https://<your-backend>.vercel.app/api`. It is public and read at build time. |

## Deploy to Vercel

Import the repository three times, as three Vercel projects. Variables only apply to new deployments, so redeploy a project after changing them.

In Atlas, open **Network Access** and allow `0.0.0.0/0`, because Vercel functions do not have fixed IP addresses. Use strong database passwords, since this accepts connections from any address.

1. **Recommender:** set **Root Directory** to `recommender` and add its variables. `https://<your-recommender>.vercel.app/health` should answer `{"ok":true}`.
2. **Backend:** set **Root Directory** to `Backend` and add its variables. Email addresses are not verified, so sign up with the admin address before you set `ADMIN_EMAIL`, then log in again to be promoted. `https://<your-backend>.vercel.app/api/health` should answer `{"ok":true,"db":1}`. Any other `db` value means MongoDB is not connected; check the function logs for the reason.
3. **Frontend:** set **Root Directory** to `frontend` and add `VITE_API_URL`.

To check the connection between the first two, open `https://<your-backend>.vercel.app/api/products/<product-id>/similar` and look for `"source":"ml"`. The first request after a quiet period can say `fallback` while the recommender starts.

Orders use a MongoDB transaction, which Atlas supports. A standalone local MongoDB has no transactions, so there the API reverses the completed steps itself if an order fails.

## API

Send the token from login as `Authorization: Bearer <token>` on every route that needs it.

| Method | Route | Access | What it does |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | Report API status and the MongoDB connection state |
| POST | `/api/auth/signup` | Public | Create an account |
| POST | `/api/auth/login` | Public | Sign in and receive a JWT |
| GET | `/api/products` | Public | List products with optional `search` and `category` filters |
| GET | `/api/products/:id` | Public | Get one product |
| GET | `/api/products/:id/similar` | Public | Up to 4 similar products in stock |
| POST | `/api/products/add` | Admin | Add a product |
| PUT | `/api/products/update/:id` | Admin | Update a product |
| DELETE | `/api/products/delete/:id` | Admin | Delete a product |
| POST | `/api/orders` | Login | Order everything in the cart. Body: `{"addressId": "..."}` |
| GET | `/api/orders` | Login | The user's own orders, newest first |
| GET | `/api/orders/:id` | Owner or admin | Get one order |
| GET | `/api/recommendations` | Login | Up to 8 recommended products. Optional `viewed=id1,id2` (10 ids at most) |

The `/api/cart` and `/api/address` routes need a login and always use the logged-in user's own data. Any user id in the URL or body is ignored.

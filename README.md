# ShopSphere AI

AI-powered MERN e-commerce platform with personalized product recommendations using Python, FastAPI, TF-IDF and cosine similarity.

## Live demo

- Shop: https://shopsphere-ai-frontend.vercel.app
- Backend API: https://shopsphere-ai-lime.vercel.app
- Recommender health check: https://shopsphere-ai-recommender.vercel.app/health

## Features

- Sign up and log in with JWT. Passwords are hashed with bcrypt.
- Two roles: user and admin.
- Admins can add, edit and delete products.
- Search products and filter them by category.
- Cart, saved addresses and checkout. Payment is not included.
- Place orders and see them in My Orders.
- "Similar products" on each product page.
- "Recommended for you" on the home page after login.

## Screenshots

<!-- Replace each line with an image, for example: ![Home](docs/home.png) -->

- Home page: _to be added_
- Product page: _to be added_
- Admin page: _to be added_
- My Orders: _to be added_

## Tech stack

| Part | Tools |
| --- | --- |
| Frontend | React 19, Vite, Tailwind CSS, React Router, Axios |
| Backend | Node.js, Express 5, Mongoose, JWT |
| Database | MongoDB (Atlas in production) |
| Recommender | Python, FastAPI, scikit-learn |
| Deployment | Vercel (three projects) |

## How it works

```text
React (frontend/) ---> Express API (Backend/) ---> MongoDB
                             |                        ^
                             v                        | reads products
                       FastAPI recommender (recommender/)
```

1. The recommender joins the title, description and category of each product into one text. The category counts extra.
2. TF-IDF turns each text into numbers. Words that are rare in the catalog count more than common ones.
3. Cosine similarity compares two products by these numbers. "Similar products" are the ones with the highest score, and products in the same category get a bonus.
4. "Recommended for you" does the same with the average of the products a user has viewed, put in the cart or ordered.
5. If the recommender is down or takes longer than 4 seconds, the API sends a simple list instead: products from the same category, or the newest products. The first request after a quiet period can be slow, so it may show this list.

Each answer has a `source` field: `ml` from the recommender, or `fallback` for the simple list.

## Project structure

```text
Backend/        Express API: routes, controllers, models and the seed script
frontend/       React app: pages, components and admin screens
recommender/    FastAPI service, recommendation engine and its tests
```

## Run locally

You need Node.js 22.13 or newer, Python 3.12 or newer, and a MongoDB database (local or Atlas). Use one terminal for each part, and start each one in the project folder. The commands are for Windows PowerShell. They also work on Mac and Linux, except where noted.

### 1. Backend

1. Install the packages and create the settings file:

   ```powershell
   cd Backend
   npm ci
   cp .env.example .env
   ```

2. Fill in `Backend/.env`. For a local database, use `MONGO_URI=mongodb://127.0.0.1:27017/shopsphere`.
3. Add 48 sample products:

   ```powershell
   npm run seed
   ```

   > **Warning:** check the database name at the end of `MONGO_URI` before you run this. The command writes to that database. It skips products whose title already exists.

4. Start the API at http://localhost:5001:

   ```powershell
   node server.js
   ```

### 2. Recommender (optional)

Without it, the shop still works and shows the simple list.

1. Install the packages and create the settings file:

   ```powershell
   cd recommender
   python -m venv .venv
   .venv\Scripts\Activate.ps1
   pip install -r requirements-dev.txt
   cp .env.example .env
   ```

   On Mac and Linux, activate with `source .venv/bin/activate`. If PowerShell blocks the script, first run `Set-ExecutionPolicy -Scope Process RemoteSigned`.

2. Fill in `recommender/.env`. Use the same database as the backend, and the same `RECOMMENDER_API_KEY`.
3. Start it at http://localhost:8000:

   ```powershell
   uvicorn main:app --reload --port 8000
   ```

Run its tests with `python -m pytest`. They need no database.

### 3. Frontend

```powershell
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173. The local API only accepts this address, so stop anything else that uses port 5173.

To get an admin account, sign up with the email address you set as `ADMIN_EMAIL`. The admin page is `/admin/products`.

## Environment variables

Never commit a `.env` file. Each folder has an `.env.example` to copy.

**Backend**

| Name | What it is for | Example |
| --- | --- | --- |
| `MONGO_URI` | Database address, ending in the database name | `mongodb+srv://<username>:<password>@<cluster-host>/shopsphere` |
| `JWT_SECRET` | Signs the login tokens | `replace-with-a-long-random-string` |
| `ADMIN_EMAIL` | The account that becomes admin | `admin@example.com` |
| `CORS_ORIGIN` | Websites that may call the API. Needed in production. | `https://your-frontend.vercel.app` |
| `RECOMMENDER_URL` | Address of the recommender | `http://localhost:8000` |
| `RECOMMENDER_API_KEY` | Password between the API and the recommender | `replace-with-the-same-value-as-the-recommender` |

**Recommender**

| Name | What it is for | Example |
| --- | --- | --- |
| `MONGO_URI` | The same database as the backend. Read access is enough. | `mongodb+srv://<username>:<password>@<cluster-host>/shopsphere` |
| `RECOMMENDER_API_KEY` | The same value as in the backend | `replace-with-a-long-random-string` |

**Frontend**

| Name | What it is for | Example |
| --- | --- | --- |
| `VITE_API_URL` | Address of the API, ending in `/api`. It is public. | `http://localhost:5001/api` |

## API overview

Routes for users and admins need the header `Authorization: Bearer <token>`. The login answer contains the token.

| Method | Route | Access | What it does |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | API and database status |
| POST | `/api/auth/signup`, `/api/auth/login` | Public | Create an account, log in |
| GET | `/api/products`, `/api/products/:id` | Public | List products (`search`, `category`), get one |
| GET | `/api/products/:id/similar` | Public | Up to 4 similar products |
| POST | `/api/products/add` | Admin | Add a product |
| PUT, DELETE | `/api/products/update/:id`, `/api/products/delete/:id` | Admin | Edit or delete a product |
| GET | `/api/cart/:userId` | User | Get your cart |
| POST, PUT, DELETE | `/api/cart/add`, `/api/cart/update`, `/api/cart/remove` | User | Change your cart |
| GET, POST | `/api/address/:userId`, `/api/address/save` | User | List or save your addresses |
| GET, POST | `/api/orders` | User | List your orders, or order your cart |
| GET | `/api/orders/:id` | User | Get one of your orders. Admins can get any order. |
| GET | `/api/recommendations` | User | Up to 8 products. Optional: `viewed=id1,id2` |

Cart and address routes always use the logged-in user. The user id in the URL is ignored.

## Deployment

1. In Atlas, allow access from `0.0.0.0/0`, because Vercel has no fixed IP addresses. Use a strong database password.
2. Import this repository into Vercel three times, once for each project below.
3. **Recommender:** set Root Directory to `recommender`. Add `MONGO_URI` and `RECOMMENDER_API_KEY`.
4. **Backend:** set Root Directory to `Backend`. Add all six backend variables. Emails are not verified, so sign up with the admin address before you set `ADMIN_EMAIL`, then log in again.
5. **Frontend:** set Root Directory to `frontend`. Add `VITE_API_URL`, for example `https://your-backend.vercel.app/api`.
6. Redeploy a project after you change its variables. Then check that `/api/health` on the backend shows `"db":1`.

## Limitations and future work

- Matching is by words, not meaning. "Earbuds" and "headphones" are unrelated words to it.
- There is no payment, admin orders page, email verification or password reset.
- Ideas: use text embeddings with Atlas Vector Search to match by meaning, and learn from what other shoppers buy.

## Author

- Name: _your name_
- Links: _GitHub, LinkedIn, portfolio_

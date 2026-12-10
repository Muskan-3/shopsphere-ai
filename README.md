# ShopSphere AI

ShopSphere AI is an e-commerce project in development. It includes account signup and login, admin screens for managing products, and storefront pages for browsing products and viewing their details. A sample electronics catalog can be added to MongoDB with the backend seed command.

## Tech stack

- **Frontend** — React, Vite, Tailwind CSS, React Router, and Axios
- **Backend** — Node.js, Express, MongoDB, and Mongoose
- **Authentication** — bcrypt for password hashing and JWTs for login

## Run locally

Use Node.js 22.13 or later in the 22.x series, npm, and a running MongoDB instance. Run the following commands from the repository root in two terminals.

### 1. Start the backend

Create `Backend/.env` with these settings. Use your MongoDB connection string and replace the example JWT secret.

```dotenv
MONGO_URI=mongodb://127.0.0.1:27017/shopsphere
JWT_SECRET=replace-with-your-own-secret
```

```sh
cd Backend
npm ci
npm run seed
node server.js
```

The seed command adds two laptops, two mobiles, and two tablets with descriptions, prices, stock counts, and product images. It is safe to run more than once: existing products with the same titles are left unchanged. The API listens on `http://localhost:5001`. Opening that address checks that Express is running. The terminal reports whether MongoDB connected.

### 2. Start the frontend

```sh
cd frontend
npm ci
npm run dev
```

Open the URL Vite prints, usually `http://localhost:5173`. Visit `/signup` to create an account, `/login` to sign in, or `/admin/products` to open the product admin screens.

Product management requires the product API, which is still in development. The admin screens and the current product API implementation allow access without signing in.

On case-sensitive filesystems, the `editProduct` import in `frontend/src/App.jsx` must match the filename `EditProduct.jsx` for the frontend to build.

## API routes

The signup and login routes are available in the repository. The product routes below describe the in-development backend implementation.

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/auth/signup` | Create an account |
| POST | `/api/auth/login` | Sign in and receive a JWT |
| GET | `/api/products` | List products |
| POST | `/api/products/add` | Add a product |
| PUT | `/api/products/update/:id` | Update a product |
| DELETE | `/api/products/delete/:id` | Delete a product |

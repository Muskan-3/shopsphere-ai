# ShopSphere AI

ShopSphere AI is a full-stack e-commerce prototype for browsing and managing an electronics catalog.

- Browse products, search by title or category, and view product details.
- Create an account and sign in. The API uses bcrypt to hash passwords and returns a JWT on login.
- Add, edit, or delete products from the admin screen.

The frontend uses React, Vite, and Tailwind CSS. The backend uses Express and stores users and products in MongoDB through Mongoose.

## Run locally

Use Node.js 22.13+ in the 22.x series, npm, and a running MongoDB instance. Open two terminals from the repository root.

### Backend

Create `Backend/.env` with your MongoDB connection string and a JWT secret.

```dotenv
MONGO_URI=mongodb://127.0.0.1:27017/shopsphere
JWT_SECRET=replace-with-a-private-secret
```

```sh
cd Backend
npm ci
npm run seed
node server.js
```

The optional seed command adds 12 sample laptops, phones, and tablets. Rerunning it skips existing products with matching titles. The API runs at `http://localhost:5001`.

### Frontend

```sh
cd frontend
npm ci
npm run dev
```

Open the URL Vite prints, usually `http://localhost:5173`. The home page shows the catalog. Use `/signup` and `/login` for account access, or open `/admin/products` to manage products.

## Deploy backend to Vercel

1. Import the repository in Vercel and set **Root Directory** to `Backend`. `Backend/vercel.json` sends every request to `server.js`.
2. Add these environment variables to the Vercel project, then redeploy. Changes to them only apply to new deployments.
   - `MONGO_URI`: your MongoDB Atlas connection string, including the database name. The name must be exactly `MONGO_URI`, not `MONGO_URL`.
   - `JWT_SECRET`: a long random string.
3. In Atlas, open **Network Access** and allow `0.0.0.0/0`, because Vercel functions do not have fixed IP addresses. Use a strong database password, since this accepts connections from any address.
4. Open `https://<your-backend>.vercel.app/api/health`. `{"ok":true,"db":1}` means the API is connected to MongoDB. Any other `db` value means it is not; check the function logs for the reason.

## API

| Method | Route | What it does |
| --- | --- | --- |
| GET | `/api/health` | Report API status and the MongoDB connection state |
| POST | `/api/auth/signup` | Create an account |
| POST | `/api/auth/login` | Sign in and receive a JWT |
| GET | `/api/products` | List products with optional `search` and `category` filters |
| GET | `/api/products/:id` | Get one product |
| POST | `/api/products/add` | Add a product |
| PUT | `/api/products/update/:id` | Update a product |
| DELETE | `/api/products/delete/:id` | Delete a product |

The admin screens and product write routes currently allow access without signing in.

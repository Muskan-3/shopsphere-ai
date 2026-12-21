
import express from "express";

import { auth, requireAdmin } from "../middleware/auth.js";
import {
    createProduct,
    getProduct,
    getSingleProduct,
    updateProduct,
    deleteProduct
} from "../controllers/productController.js";
import { getSimilarProducts } from "../controllers/recommendationController.js";

const router = express.Router();

// 1. CREATE - Add a new product (admin only)
router.post("/add", auth, requireAdmin, createProduct);

// 2. READ - Get all products
router.get("/", getProduct);

// 3. READ - Get a single product by ID
router.get("/:id", getSingleProduct);

// Products similar to one product
router.get("/:id/similar", getSimilarProducts);

// 4. UPDATE - Update product by ID (admin only)
router.put("/update/:id", auth, requireAdmin, updateProduct);

// 5. DELETE - Delete product by ID (admin only)
router.delete("/delete/:id", auth, requireAdmin, deleteProduct);

export default router;

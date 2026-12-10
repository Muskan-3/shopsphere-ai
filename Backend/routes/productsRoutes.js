
import express from "express";

import {
    createProduct,
    getProduct,
    getSingleProduct,
    updateProduct,
    deleteProduct
} from "../controllers/productController.js";

const router = express.Router();

// 1. CREATE - Add a new product
router.post("/add", createProduct);

// 2. READ - Get all products
router.get("/", getProduct);

// 3. READ - Get a single product by ID
router.get("/:id", getSingleProduct);

// 4. UPDATE - Update product by ID
router.put("/update/:id", updateProduct);

// 5. DELETE - Delete product by ID
router.delete("/delete/:id", deleteProduct);

export default router;

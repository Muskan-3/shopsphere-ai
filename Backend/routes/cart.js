
import express from "express";

import { auth } from "../middleware/auth.js";
import {
    addToCart,
    removeItem,
    updateQuantity,
    getCart
} from "../controllers/cartController.js";

const router = express.Router();

// Every cart route works on the logged-in user's own data.
router.use(auth);

router.post("/add", addToCart);
router.delete("/remove", removeItem);
router.put("/update", updateQuantity);
router.get("/:userId", getCart);

export default router;

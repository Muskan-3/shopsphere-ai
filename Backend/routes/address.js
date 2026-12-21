import express from "express";

import { auth } from "../middleware/auth.js";
import {
    saveAddress,
    getAddresses
} from "../controllers/addressController.js";

const router = express.Router();

// Every address route works on the logged-in user's own data.
router.use(auth);

router.post("/save", saveAddress);
router.get("/:userId", getAddresses);

export default router;

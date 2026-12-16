import express from "express";

import {
    saveAddress,
    getAddresses
} from "../controllers/addressController.js";

const router = express.Router();

router.post("/save", saveAddress);
router.get("/:userId", getAddresses);

export default router;

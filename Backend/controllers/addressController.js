import Address from "../models/address.js";

const REQUIRED_FIELDS = [
    "fullName",
    "phone",
    "addressLine",
    "city",
    "state",
    "pincode"
];

// 1. SAVE ADDRESS
export const saveAddress = async (req, res) => {
    try {
        const missing = REQUIRED_FIELDS.filter(
            (field) => !String(req.body?.[field] ?? "").trim()
        );

        if (missing.length > 0) {
            return res.status(400).json({
                message: `Missing required fields: ${missing.join(", ")}`
            });
        }

        const {
            fullName,
            phone,
            addressLine,
            city,
            state,
            pincode
        } = req.body;

        const address = await Address.create({
            userId: req.user.id,
            fullName,
            phone,
            addressLine,
            city,
            state,
            pincode
        });

        res.status(201).json({
            message: "Address saved successfully",
            address
        });

    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            error: error.message
        });
    }
};


// 2. GET ALL ADDRESSES OF THE LOGGED-IN USER (any id in the URL is ignored)
export const getAddresses = async (req, res) => {
    try {
        // Newest address first
        const addresses = await Address.find({ userId: req.user.id }).sort({ createdAt: -1 });

        res.status(200).json({
            message: "Addresses fetched successfully",
            addresses
        });

    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            error: error.message
        });
    }
};

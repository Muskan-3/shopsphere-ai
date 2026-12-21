
import Product from "../models/product.js";

const TEXT_FIELDS = ["title", "description", "category", "image"];
const NUMBER_FIELDS = ["price", "stock"];

// Copies only the known product fields from the request body and checks them.
// Returns { data } or { error }.
const readProductFields = (body) => {
    const data = {};

    for (const field of [...TEXT_FIELDS, ...NUMBER_FIELDS]) {
        if (body?.[field] !== undefined) {
            data[field] = body[field];
        }
    }

    for (const field of TEXT_FIELDS) {
        if (field in data && typeof data[field] !== "string") {
            return { error: `${field} must be text` };
        }
    }

    if ("title" in data && data.title.trim() === "") {
        return { error: "title is required" };
    }

    for (const field of NUMBER_FIELDS) {
        if (field in data && !(Number.isFinite(data[field]) && data[field] >= 0)) {
            return { error: `${field} must be a number that is 0 or more` };
        }
    }

    return { data };
};

// Query values can also be arrays or objects, which are ignored
const readFilter = (value) =>
    typeof value === "string"
        ? value.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        : "";

// 1. CREATE PRODUCT
export const createProduct = async (req, res) => {
    try {
        const { data, error } = readProductFields(req.body);

        if (error) {
            return res.status(400).json({
                message: error
            });
        }

        if (data.title === undefined || data.price === undefined) {
            return res.status(400).json({
                message: "title and price are required"
            });
        }

        const product = await Product.create(data);

        res.status(201).json({
            message: "Product created successfully",
            product
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            error: error.message
        });
    }
};


// 2. GET ALL PRODUCTS + SEARCH + CATEGORY FILTER
export const getProduct = async (req, res) => {
    try {
        const search = readFilter(req.query.search);
        const category = readFilter(req.query.category);

        let filter = {};

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: "i" } },
                { category: { $regex: search, $options: "i" } }
            ];
        }

        if (category) {
            filter.category = {
                $regex: `^${category}$`,
                $options: "i"
            };
        }

        const products = await Product.find(filter);

        res.status(200).json({
            message: "Products fetched successfully",
            totalProducts: products.length,
            products
        });

    } catch (error) {
        console.error("Get products error:", error.message);

        res.status(500).json({
            message: "Server Error",
            error: error.message
        });
    }
};
// 3. GET SINGLE PRODUCT BY ID
export const getSingleProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            message: "Product fetched successfully",
            product
        });

    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            error: error.message
        });
    }
};


// 4. UPDATE PRODUCT
export const updateProduct = async (req, res) => {
    try {
        const { data, error } = readProductFields(req.body);

        if (error) {
            return res.status(400).json({
                message: error
            });
        }

        if (Object.keys(data).length === 0) {
            return res.status(400).json({
                message: "No product fields to update"
            });
        }

        const updated = await Product.findByIdAndUpdate(
            req.params.id,
            data,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updated) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            message: "Product updated successfully",
            product: updated
        });

    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            error: error.message
        });
    }
};


// 5. DELETE PRODUCT
export const deleteProduct = async (req, res) => {
    try {
        const deleted = await Product.findByIdAndDelete(req.params.id);

        if (!deleted) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            message: "Product deleted successfully",
            product: deleted
        });

    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            error: error.message
        });
    }
};

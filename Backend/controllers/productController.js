
import Product from "../models/product.js";

// 1. CREATE PRODUCT
export const createProduct = async (req, res) => {
    try {
        const product = await Product.create(req.body);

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
        console.log("GET PRODUCT FUNCTION CALLED");
        console.log("QUERY RECEIVED:", req.query);

        const { search, category } = req.query;

        let filter = {};

        if (search && search.trim() !== "") {
            filter.$or = [
                { title: { $regex: search.trim(), $options: "i" } },
                { category: { $regex: search.trim(), $options: "i" } }
            ];
        }

        if (category && category.trim() !== "") {
            filter.category = {
                $regex: `^${category.trim()}$`,
                $options: "i"
            };
        }

        console.log("FILTER:", JSON.stringify(filter));

        const products = await Product.find(filter);

        console.log("PRODUCTS FOUND:", products.length);

        res.status(200).json({
            message: "Products fetched successfully",
            totalProducts: products.length,
            products
        });

    } catch (error) {
        console.log("ERROR:", error.message);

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
        const updated = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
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

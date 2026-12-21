import mongoose from "mongoose";
import Cart from "../models/cart.js";
import Order from "../models/order.js";
import Product from "../models/product.js";
import {
    fetchRecommendedIds,
    fetchSimilarIds
} from "../services/recommender.js";

const SIMILAR_LIMIT = 4;
const RECOMMENDED_LIMIT = 8;
const MAX_VIEWED = 10;
// The recommender accepts up to 200 ids
const MAX_HISTORY = 100;
// The recommender does not know about stock, so ask for spare results
const SPARE_FACTOR = 3;

const IN_STOCK = { stock: { $gt: 0 } };

const isId = (value) =>
    typeof value === "string" && mongoose.isObjectIdOrHexString(value);

// Loads in-stock products, keeping the order of the ids
const loadInOrder = async (ids, limit) => {
    if (!ids?.length) {
        return [];
    }

    const products = await Product.find({
        _id: { $in: ids.filter(isId) },
        ...IN_STOCK
    });
    const byId = new Map(products.map((product) => [product.id, product]));

    return ids
        .map((id) => byId.get(id))
        .filter(Boolean)
        .slice(0, limit);
};

const serverError = (res, label, error) => {
    console.error(`${label}:`, error);

    return res.status(500).json({
        message: "Server error"
    });
};

// 1. PRODUCTS SIMILAR TO ONE PRODUCT (public)
export const getSimilarProducts = async (req, res) => {
    try {
        const { id } = req.params;
        const product = isId(id) ? await Product.findById(id) : null;

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        let source = "ml";
        let products = await loadInOrder(
            await fetchSimilarIds(product.id, SIMILAR_LIMIT * SPARE_FACTOR),
            SIMILAR_LIMIT
        );

        if (products.length === 0) {
            source = "fallback";
            // Strength 2 ignores upper and lower case
            products = await Product.find({
                _id: { $ne: product._id },
                category: product.category,
                ...IN_STOCK
            })
                .collation({ locale: "en", strength: 2 })
                .sort({ createdAt: -1, _id: -1 })
                .limit(SIMILAR_LIMIT);
        }

        res.status(200).json({
            message: "Similar products fetched successfully",
            source,
            products
        });

    } catch (error) {
        return serverError(res, "Similar products error", error);
    }
};

// Ids the user is interested in: viewed, in the cart, then ordered (newest first)
const readHistory = async (userId, viewedQuery) => {
    const viewed = typeof viewedQuery === "string"
        ? viewedQuery.split(",").map((id) => id.trim()).filter(isId).slice(0, MAX_VIEWED)
        : [];

    const [cart, orders] = await Promise.all([
        Cart.findOne({ userId }),
        Order.find({ userId }).sort({ createdAt: -1 }).limit(20)
    ]);

    const ids = [
        ...viewed.map((id) => id.toLowerCase()),
        ...(cart?.items ?? []).map((item) => String(item.productId)),
        ...orders.flatMap((order) => order.items.map((item) => String(item.productId)))
    ];

    return [...new Set(ids)].slice(0, MAX_HISTORY);
};

// 2. RECOMMENDATIONS FOR THE LOGGED-IN USER
export const getRecommendations = async (req, res) => {
    try {
        const history = await readHistory(req.user.id, req.query.viewed);

        let source = "ml";
        let products = history.length > 0
            ? await loadInOrder(
                await fetchRecommendedIds(history, RECOMMENDED_LIMIT * SPARE_FACTOR),
                RECOMMENDED_LIMIT
            )
            : [];

        if (products.length === 0) {
            source = "fallback";
            products = await Product.find({ _id: { $nin: history }, ...IN_STOCK })
                .sort({ createdAt: -1, _id: -1 })
                .limit(RECOMMENDED_LIMIT);
        }

        res.status(200).json({
            message: "Recommendations fetched successfully",
            source,
            products
        });

    } catch (error) {
        return serverError(res, "Recommendations error", error);
    }
};

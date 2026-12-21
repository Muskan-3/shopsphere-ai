import mongoose from "mongoose";
import Address from "../models/address.js";
import Order from "../models/order.js";
import placeOrder, { OrderError } from "../services/placeOrder.js";

const serverError = (res, label, error) => {
    console.error(`${label}:`, error);

    return res.status(500).json({
        message: "Server error"
    });
};

// 1. PLACE AN ORDER FROM THE LOGGED-IN USER'S CART
export const createOrder = async (req, res) => {
    try {
        const { addressId } = req.body ?? {};

        if (typeof addressId !== "string" || !mongoose.isObjectIdOrHexString(addressId)) {
            return res.status(400).json({
                message: "A valid addressId is required"
            });
        }

        const address = await Address.findOne({
            _id: addressId,
            userId: req.user.id
        });

        if (!address) {
            return res.status(404).json({
                message: "Address not found"
            });
        }

        const order = await placeOrder(req.user.id, address);

        res.status(201).json({
            message: "Order placed successfully",
            order
        });

    } catch (error) {
        if (error instanceof OrderError) {
            return res.status(400).json({
                message: error.message
            });
        }

        return serverError(res, "Create order error", error);
    }
};


// 2. GET THE LOGGED-IN USER'S ORDERS, NEWEST FIRST
export const getOrders = async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.user.id })
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Orders fetched successfully",
            orders
        });

    } catch (error) {
        return serverError(res, "Get orders error", error);
    }
};


// 3. GET ONE ORDER (its owner or an admin)
export const getOrder = async (req, res) => {
    try {
        const { id } = req.params;

        const order = mongoose.isObjectIdOrHexString(id)
            ? await Order.findById(id)
            : null;

        const allowed =
            order &&
            (req.user.role === "admin" || String(order.userId) === req.user.id);

        // The same answer for "missing" and "not yours", so ids cannot be probed
        if (!allowed) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        res.status(200).json({
            message: "Order fetched successfully",
            order
        });

    } catch (error) {
        return serverError(res, "Get order error", error);
    }
};

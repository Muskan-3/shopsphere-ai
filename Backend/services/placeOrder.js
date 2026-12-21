import mongoose from "mongoose";
import Cart from "../models/cart.js";
import Order from "../models/order.js";
import Product from "../models/product.js";

// A problem the customer can fix. The message is safe to show.
export class OrderError extends Error {}

const stockMessage = (title, stock, quantity) =>
    stock > 0
        ? `Only ${stock} of "${title}" left in stock, but your cart has ${quantity}`
        : `"${title}" is out of stock`;

// Turns the user's cart into an order. "undo" collects the steps that reverse
// each write. It is only needed when there is no transaction to roll back.
const createOrderFromCart = async (userId, address, { session, undo }) => {
    // Emptying the cart first means that two requests sent at the same time
    // (a double click) cannot both order the same items.
    const cart = await Cart.findOneAndUpdate(
        { userId, "items.0": { $exists: true } },
        { $set: { items: [] } },
        { returnDocument: "before", session }
    );

    if (!cart) {
        throw new OrderError("Your cart is empty");
    }

    undo.push(() =>
        Cart.updateOne(
            { _id: cart._id },
            { $push: { items: { $each: cart.toObject().items, $position: 0 } } }
        )
    );

    const quantities = new Map();

    for (const { productId, quantity } of cart.items) {
        const id = String(productId);
        quantities.set(id, (quantities.get(id) || 0) + quantity);
    }

    // Products deleted from the shop are not found here and are skipped, which
    // matches what the checkout page shows.
    const products = await Product.find(
        { _id: { $in: [...quantities.keys()] } },
        null,
        { session }
    );

    if (products.length === 0) {
        throw new OrderError("The products in your cart are no longer available");
    }

    // Check everything first, so the message can list every problem at once
    const problems = products
        .filter((p) => p.stock < quantities.get(p.id))
        .map((p) => stockMessage(p.title, p.stock, quantities.get(p.id)));

    if (problems.length > 0) {
        throw new OrderError(problems.join(". "));
    }

    const items = [];

    for (const { id, title } of products) {
        const quantity = quantities.get(id);

        // The filter and the update are one atomic step, so stock never goes negative
        const product = await Product.findOneAndUpdate(
            { _id: id, stock: { $gte: quantity } },
            { $inc: { stock: -quantity } },
            { returnDocument: "after", session }
        );

        if (!product) {
            throw new OrderError(`"${title}" has just sold out or has too little stock left`);
        }

        undo.push(() =>
            Product.updateOne({ _id: id }, { $inc: { stock: quantity } })
        );

        items.push({
            productId: product._id,
            title: product.title,
            price: product.price,
            quantity
        });
    }

    const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    const [order] = await Order.create(
        [
            {
                userId,
                items,
                total: Math.round(total * 100) / 100,
                address: {
                    fullName: address.fullName,
                    phone: address.phone,
                    addressLine: address.addressLine,
                    city: address.city,
                    state: address.state,
                    pincode: address.pincode
                }
            }
        ],
        { session }
    );

    return order;
};

// Standalone MongoDB servers (a typical local install) have no transactions.
// Atlas clusters are replica sets, which do.
const isTransactionUnsupported = (error) =>
    error.code === 20 ||
    /Transaction numbers are only allowed|does not support retryable writes/i.test(
        error.message
    );

const placeOrder = async (userId, address) => {
    try {
        return await mongoose.connection.transaction((session) =>
            createOrderFromCart(userId, address, { session, undo: [] })
        );
    } catch (error) {
        if (error instanceof OrderError || !isTransactionUnsupported(error)) {
            throw error;
        }
    }

    // No transactions: reverse the completed steps by hand if one fails
    const undo = [];

    try {
        return await createOrderFromCart(userId, address, { undo });
    } catch (error) {
        for (const step of undo.reverse()) {
            try {
                await step();
            } catch (undoError) {
                console.error("Order rollback step failed:", undoError.message);
            }
        }

        throw error;
    }
};

export default placeOrder;


import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

export default function Cart() {
    const userId = localStorage.getItem("userId");

    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);

    // 1. LOAD CART DATA
    const loadCart = async () => {
        try {
            if (!userId) {
                setCart({ items: [] });
                return;
            }

            const res = await api.get(`/cart/${userId}`);

            setCart(res.data.cart);

        } catch (error) {
            console.error("Error loading cart:", error);

            if (error.response?.status === 404) {
                setCart({ items: [] });
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCart();
    }, []);

    // 2. UPDATE ITEM QUANTITY
    const updateQuantity = async (productId, quantity) => {
        if (quantity < 1) return;

        try {
            await api.put("/cart/update", {
                userId,
                productId,
                quantity
            });

            // The update response has no product details, so reload the cart
            await loadCart();

            // Update Navbar cart count
            window.dispatchEvent(new Event("cartUpdated"));

        } catch (error) {
            console.error("Error updating quantity:", error);
            alert("Failed to update quantity");
        }
    };

    // 3. REMOVE ITEM FROM CART
const removeItem = async (productId) => {
    try {
        await api.delete("/cart/remove", {
            data: {
                userId,
                productId
            }
        });

        // The remove response has no product details, so reload the cart
        await loadCart();

        // Update Navbar cart count
        window.dispatchEvent(new Event("cartUpdated"));

    } catch (error) {
        console.error("Error removing item:", error);
        alert("Failed to remove item");
    }
};

// UPDATE ITEM QUANTITY

// Update item quantity
const updateQty = async (productId, quantity) => {
    try {
        // If quantity becomes 0, remove the item
        if (quantity === 0) {
            await removeItem(productId);
            return;
        }

        // Update quantity in backend
        await api.put("/cart/update", {
            userId,
            productId,
            quantity
        });

        // Reload cart data
        await loadCart();

        // Update Navbar cart count
        window.dispatchEvent(new Event("cartUpdated"));

    } catch (error) {
        console.error("Error updating quantity:", error);
    }
};

    // Loading
    if (loading) {
        return <div className="p-6 text-center text-gray-500">Loading...</div>;
    }

    if (!userId) {
        return (
            <div className="p-10 text-center text-gray-600">
                Please <Link to="/login" className="text-blue-600 underline">login</Link> to view your cart.
            </div>
        );
    }

    if (!cart || cart.items.length === 0) {
        return (
            <div className="p-10 text-center text-gray-600">
                <p className="mb-3">Your cart is empty.</p>
                <Link to="/" className="text-blue-600 underline">Continue shopping</Link>
            </div>
        );
    }



    // 3. CALCULATE TOTAL
    // (products deleted from the shop come back as null)
    const total = cart.items.reduce(
        (sum, item) =>
            sum + (item.productId?.price ?? 0) * item.quantity,
        0
    );

    return (
        <div className="max-w-4xl mx-auto p-6">

            <h1 className="text-2xl font-bold mb-6">
                Your Cart
            </h1>

            {cart.items.map((item) => {
                const product = item.productId;

                if (!product) return null;

                return (
                    <div
                        key={item._id}
                        className="flex items-center justify-between gap-4 bg-white border border-gray-200 shadow-sm p-4 mb-3 rounded-lg"
                    >
                        <div className="flex items-center gap-4 flex-1">
                            <img
                                src={product.image}
                                alt={product.title}
                                className="w-16 h-16 object-contain"
                            />

                            <div>
                                <h2 className="font-semibold text-gray-900">
                                    {product.title}
                                </h2>

                                <p className="text-sm text-gray-500">
                                    ₹{product.price?.toLocaleString("en-IN")} each
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">

                            <button
                                onClick={() =>
                                    updateQuantity(
                                        product._id,
                                        item.quantity - 1
                                    )
                                }
                                disabled={item.quantity <= 1}
                                className="bg-gray-100 hover:bg-gray-200 w-8 h-8 rounded disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                -
                            </button>

                            <span className="w-6 text-center">{item.quantity}</span>

                            <button
                                onClick={() =>
                                    updateQuantity(
                                        product._id,
                                        item.quantity + 1
                                    )
                                }
                                className="bg-gray-100 hover:bg-gray-200 w-8 h-8 rounded"
                            >
                                +
                            </button>

                        </div>

                        <p className="font-semibold w-24 text-right">
                            ₹{(product.price * item.quantity).toLocaleString("en-IN")}
                        </p>

                        <button
                            onClick={() => removeItem(product._id)}
                            className="text-gray-400 hover:text-red-600 text-xl"
                            aria-label="Remove item"
                        >
                            ×
                        </button>

                    </div>
                );
            })}

            <div className="text-right mt-6">
                <h2 className="text-xl font-bold">
                    Total: ₹{total.toLocaleString("en-IN")}
                </h2>

                <Link
                    to="/checkout"
                    className="inline-block mt-4 bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700"
                >
                    Proceed to Checkout
                </Link>
            </div>

        </div>
    );
}

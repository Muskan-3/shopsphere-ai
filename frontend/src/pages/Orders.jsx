import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

export default function Orders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const load = async () => {
            try {
                const res = await api.get("/orders");
                setOrders(res.data.orders || []);
            } catch (err) {
                console.error("Load orders error:", err);
                setError("Failed to load your orders. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        load();
    }, []);

    if (loading) {
        return <p className="p-10 text-center text-gray-500">Loading your orders...</p>;
    }

    if (error) {
        return <p className="p-10 text-center text-red-500">{error}</p>;
    }

    if (orders.length === 0) {
        return (
            <div className="p-10 text-center text-gray-600">
                <p className="mb-3">You have not placed any orders yet.</p>
                <Link to="/" className="text-blue-600 underline">Start shopping</Link>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto p-6">

            <h1 className="text-2xl font-bold mb-6">My Orders</h1>

            {orders.map((order) => (
                <div
                    key={order._id}
                    className="bg-white border border-gray-200 shadow-sm rounded-lg p-4 mb-4"
                >
                    <div className="flex flex-wrap justify-between gap-2 border-b border-gray-200 pb-3 mb-3">
                        <div className="min-w-0">
                            <p className="font-semibold break-all">Order {order._id}</p>
                            <p className="text-sm text-gray-500">
                                {new Date(order.createdAt).toLocaleString("en-IN", {
                                    dateStyle: "medium",
                                    timeStyle: "short"
                                })}
                            </p>
                        </div>

                        <span className="h-fit bg-green-100 text-green-700 text-sm px-3 py-1 rounded-full capitalize">
                            {order.status}
                        </span>
                    </div>

                    {order.items.map((item) => (
                        <div key={item.productId} className="flex justify-between gap-3 py-1">
                            <span>{item.title} × {item.quantity}</span>
                            <span>₹{(item.price * item.quantity).toLocaleString("en-IN")}</span>
                        </div>
                    ))}

                    <div className="flex justify-between font-bold border-t border-gray-200 mt-2 pt-2">
                        <span>Total</span>
                        <span>₹{order.total.toLocaleString("en-IN")}</span>
                    </div>

                    <p className="text-sm text-gray-600 mt-3">
                        Delivering to {order.address.fullName}, {order.address.addressLine},{" "}
                        {order.address.city}, {order.address.state} - {order.address.pincode}
                    </p>
                </div>
            ))}

        </div>
    );
}

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

const EMPTY_FORM = {
    fullName: "",
    phone: "",
    addressLine: "",
    city: "",
    state: "",
    pincode: ""
};

const FIELDS = [
    { name: "fullName", placeholder: "Full name", span: 2 },
    { name: "phone", placeholder: "Phone number", type: "tel", pattern: "[0-9]{10}", title: "Enter a 10 digit phone number" },
    { name: "pincode", placeholder: "Pincode", pattern: "[0-9]{6}", title: "Enter a 6 digit pincode" },
    { name: "addressLine", placeholder: "House no., street, area", span: 2 },
    { name: "city", placeholder: "City" },
    { name: "state", placeholder: "State" }
];

export default function Checkout() {
    const userId = localStorage.getItem("userId");

    const [cart, setCart] = useState(null);
    const [addresses, setAddresses] = useState([]);
    const [selectedId, setSelectedId] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);

    // Nothing to load when logged out
    const [loading, setLoading] = useState(Boolean(userId));
    const [saving, setSaving] = useState(false);
    const [msg, setMsg] = useState(null); // { type: "success" | "error", text }
    const [placing, setPlacing] = useState(false);
    // The saved order, shown on the success screen
    const [placedOrder, setPlacedOrder] = useState(null);

    // Load the cart and the user's saved addresses
    useEffect(() => {
        if (!userId) return;

        const load = async () => {
            try {
                const [cartRes, addrRes] = await Promise.allSettled([
                    api.get(`/cart/${userId}`),
                    api.get(`/address/${userId}`)
                ]);

                // A missing cart comes back as 404, which just means "empty"
                if (cartRes.status === "fulfilled") {
                    setCart(cartRes.value.data.cart);
                } else {
                    setCart({ items: [] });
                }

                if (addrRes.status === "fulfilled") {
                    const list = addrRes.value.data.addresses || [];
                    setAddresses(list);

                    if (list.length > 0) {
                        setSelectedId(list[0]._id);
                    } else {
                        setShowForm(true);
                    }
                } else {
                    setShowForm(true);
                    setMsg({ type: "error", text: "Could not load saved addresses" });
                }
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [userId]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    // Save a new address, then select it
    const handleSaveAddress = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setMsg(null);

            const res = await api.post("/address/save", { userId, ...form });
            const saved = res.data.address;

            setAddresses((prev) => [saved, ...prev]);
            setSelectedId(saved._id);
            setForm(EMPTY_FORM);
            setShowForm(false);
            setMsg({ type: "success", text: "Address saved" });
        } catch (err) {
            setMsg({
                type: "error",
                text: err.response?.data?.message || "Could not save address"
            });
        } finally {
            setSaving(false);
        }
    };

    // The server reads the cart and the prices itself, so only the address is sent
    const handlePlaceOrder = async () => {
        if (!selectedId) {
            setMsg({ type: "error", text: "Please select a delivery address" });
            return;
        }

        try {
            setPlacing(true);
            setMsg(null);

            const res = await api.post("/orders", { addressId: selectedId });

            setPlacedOrder(res.data.order);

            // The cart is empty now: refresh the Navbar count
            window.dispatchEvent(new Event("cartUpdated"));
        } catch (err) {
            setMsg({
                type: "error",
                text: err.response?.data?.message || "Could not place your order. Please try again."
            });
        } finally {
            setPlacing(false);
        }
    };

    if (loading) {
        return <div className="p-6">Loading...</div>;
    }

    if (placedOrder) {
        const { _id: orderId, address, items: orderItems, total: orderTotal } = placedOrder;

        return (
            <div className="max-w-xl mx-auto p-6 text-center">

                <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-green-600 text-white text-4xl flex items-center justify-center">
                    ✓
                </div>

                <h1 className="text-2xl font-bold mb-2">
                    Order placed successfully!
                </h1>

                <p className="text-gray-600 mb-1">
                    Thank you for shopping with us.
                </p>

                <p className="text-gray-600 mb-6 break-all">
                    Order ID: <span className="font-semibold">{orderId}</span>
                </p>

                <div className="bg-white border border-gray-200 shadow-sm rounded-lg p-4 text-left mb-6">

                    {orderItems.map((item) => (
                        <div key={item.productId} className="flex justify-between py-1">
                            <span>
                                {item.title} × {item.quantity}
                            </span>
                            <span>
                                ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                            </span>
                        </div>
                    ))}

                    <div className="flex justify-between font-bold border-t border-gray-300 mt-2 pt-2">
                        <span>Total</span>
                        <span>₹{orderTotal.toLocaleString("en-IN")}</span>
                    </div>

                    <p className="mt-4 font-semibold">Delivering to</p>
                    <p>{address.fullName}</p>
                    <p>{address.addressLine}</p>
                    <p>{address.city}, {address.state} - {address.pincode}</p>

                </div>

                <div className="flex flex-wrap justify-center gap-3">
                    <Link
                        to="/orders"
                        className="inline-block border border-gray-400 px-6 py-2 rounded-md hover:bg-gray-100"
                    >
                        My Orders
                    </Link>

                    <Link
                        to="/"
                        className="inline-block bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700"
                    >
                        Continue Shopping
                    </Link>
                </div>

            </div>
        );
    }

    if (!userId) {
        return (
            <div className="p-6">
                Please <Link to="/login" className="text-blue-600 underline">login</Link> to checkout.
            </div>
        );
    }

    // Ignore items whose product was deleted
    const items = (cart?.items || []).filter((i) => i.productId);

    if (items.length === 0) {
        return (
            <div className="p-6">
                Your cart is empty.{" "}
                <Link to="/" className="text-blue-600 underline">Continue shopping</Link>
            </div>
        );
    }

    const total = items.reduce(
        (sum, item) => sum + item.productId.price * item.quantity,
        0
    );

    return (
        <div className="max-w-5xl mx-auto p-6">

            <h1 className="text-2xl font-bold mb-6">Checkout</h1>

            {msg && (
                <div
                    role="status"
                    className={`mb-4 px-4 py-3 rounded-md text-white ${
                        msg.type === "success" ? "bg-green-600" : "bg-red-600"
                    }`}
                >
                    {msg.text}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                {/* Left: delivery address */}
                <div className="md:col-span-2">

                    <h2 className="text-xl font-semibold mb-3">Delivery Address</h2>

                    {addresses.map((a) => (
                        <label
                            key={a._id}
                            className={`flex gap-3 items-start border rounded-md p-4 mb-3 cursor-pointer ${
                                selectedId === a._id ? "border-blue-500 bg-blue-50" : "border-gray-300"
                            }`}
                        >
                            <input
                                type="radio"
                                name="address"
                                checked={selectedId === a._id}
                                onChange={() => setSelectedId(a._id)}
                                className="mt-1"
                            />
                            <div>
                                <p className="font-semibold">{a.fullName}</p>
                                <p>{a.addressLine}</p>
                                <p>{a.city}, {a.state} - {a.pincode}</p>
                                <p className="text-gray-600">Phone: {a.phone}</p>
                            </div>
                        </label>
                    ))}

                    {!showForm && (
                        <button
                            type="button"
                            onClick={() => setShowForm(true)}
                            className="text-blue-600 underline"
                        >
                            + Add new address
                        </button>
                    )}

                    {showForm && (
                        <form
                            onSubmit={handleSaveAddress}
                            className="bg-white border border-gray-200 shadow-sm rounded-lg p-4 grid grid-cols-2 gap-3"
                        >
                            {FIELDS.map((f) => (
                                <input
                                    key={f.name}
                                    name={f.name}
                                    type={f.type || "text"}
                                    placeholder={f.placeholder}
                                    pattern={f.pattern}
                                    title={f.title}
                                    value={form[f.name]}
                                    onChange={handleChange}
                                    required
                                    className={`border border-gray-400 px-3 py-2 rounded-md outline-none focus:border-blue-500 ${
                                        f.span === 2 ? "col-span-2" : ""
                                    }`}
                                />
                            ))}

                            <div className="col-span-2 flex gap-3">
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="bg-blue-600 text-white px-5 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-300"
                                >
                                    {saving ? "Saving..." : "Save Address"}
                                </button>

                                {addresses.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowForm(false);
                                            setForm(EMPTY_FORM);
                                        }}
                                        className="border border-gray-400 px-5 py-2 rounded-md hover:bg-gray-100"
                                    >
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </form>
                    )}

                </div>

                {/* Right: order summary */}
                <div className="bg-white border border-gray-200 shadow-sm rounded-lg p-4 h-fit">

                    <h2 className="text-xl font-semibold mb-3">Order Summary</h2>

                    {items.map((item) => (
                        <div
                            key={item._id}
                            className="flex justify-between gap-3 py-2 border-b border-gray-200"
                        >
                            <div>
                                <p className="font-medium">{item.productId.title}</p>
                                <p className="text-sm text-gray-600">
                                    ₹{item.productId.price.toLocaleString("en-IN")} × {item.quantity}
                                </p>
                            </div>
                            <p className="font-semibold">
                                ₹{(item.productId.price * item.quantity).toLocaleString("en-IN")}
                            </p>
                        </div>
                    ))}

                    <div className="flex justify-between text-lg font-bold mt-4">
                        <span>Total</span>
                        <span>₹{total.toLocaleString("en-IN")}</span>
                    </div>

                    <button
                        type="button"
                        onClick={handlePlaceOrder}
                        disabled={!selectedId || placing}
                        className="w-full mt-4 bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                    >
                        {placing ? "Placing order..." : "Place Order"}
                    </button>

                    {!selectedId && (
                        <p className="text-sm text-gray-600 mt-2">
                            Add a delivery address to place your order.
                        </p>
                    )}

                </div>

            </div>

        </div>
    );
}

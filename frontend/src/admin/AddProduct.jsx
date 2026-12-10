
import { useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";

export default function AddProduct() {

    const [form, setForm] = useState({
        title: "",
        description: "",
        price: "",
        category: "",
        image: "",
        stock: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    // Handle input changes
    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    // Submit product
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            setError("");

            await api.post("/products/add", {
                ...form,
                price: Number(form.price),
                stock: Number(form.stock),
            });

            alert("Product added successfully!");

            navigate("/admin/products");

        } catch (err) {
            console.error("Add product error:", err);

            setError(
                err.response?.data?.message ||
                "Failed to add product"
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-xl mx-auto mt-10 p-6 bg-white shadow-lg rounded-lg">

            <h2 className="text-2xl font-bold mb-6">
                Add New Product
            </h2>

            {error && (
                <p className="text-red-500 mb-4">{error}</p>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">

                {Object.keys(form).map((key) => (
                    key === "description" ? (
                        <textarea
                            key={key}
                            name={key}
                            placeholder="Description"
                            value={form[key]}
                            onChange={handleChange}
                            required
                            className="w-full border p-2 rounded"
                        />
                    ) : (
                        <input
                            key={key}
                            type={
                                key === "price" || key === "stock"
                                    ? "number"
                                    : "text"
                            }
                            name={key}
                            placeholder={
                                key.charAt(0).toUpperCase() + key.slice(1)
                            }
                            value={form[key]}
                            onChange={handleChange}
                            required
                            min={
                                key === "price" || key === "stock"
                                    ? "0"
                                    : undefined
                            }
                            className="w-full border p-2 rounded"
                        />
                    )
                ))}

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 disabled:opacity-50"
                >
                    {loading ? "Adding Product..." : "Add Product"}
                </button>

            </form>
        </div>
    );
}

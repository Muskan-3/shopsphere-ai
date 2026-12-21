
import { useEffect, useState } from "react";
import api from "../api/axios";
import { useNavigate, useParams } from "react-router-dom";

export default function EditProducts() {

    const { id } = useParams();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        title: "",
        description: "",
        price: "",
        category: "",
        image: "",
        stock: "",
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const allowedFields = [
        "title",
        "description",
        "price",
        "category",
        "image",
        "stock",
    ];

    // Load product
    useEffect(() => {
        const loadProduct = async () => {
            try {
                const res = await api.get("/products");

                const product = res.data.products.find(
                    (p) => String(p._id) === String(id)
                );

                if (!product) {
                    setError("Product not found");
                    return;
                }

                setForm({
                    title: product.title || "",
                    description: product.description || "",
                    price: product.price ?? "",
                    category: product.category || "",
                    image: product.image || "",
                    stock: product.stock ?? "",
                });

            } catch (err) {
                console.error("Load product error:", err);
                setError("Failed to load product");

            } finally {
                setLoading(false);
            }
        };

        loadProduct();
    }, [id]);

    // Handle input changes
    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    // Update product
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            await api.put(`/products/update/${id}`, {
                ...form,
                price: Number(form.price),
                stock: Number(form.stock),
            });

            alert("Product updated successfully!");

            navigate("/admin/products");

        } catch (err) {
            console.error("Update product error:", err);

            setError(
                err.response?.data?.message ||
                "Failed to update product"
            );
        }
    };

    if (loading) {
        return <p className="text-center mt-10">Loading product...</p>;
    }

    if (error) {
        return <p className="text-center text-red-500 mt-10">{error}</p>;
    }

    return (
        <div className="max-w-lg mx-auto mt-10 bg-white p-6 shadow rounded">

            <h2 className="text-2xl font-bold mb-6">
                Edit Product
            </h2>

            <form onSubmit={handleSubmit} className="space-y-3">

                {allowedFields.map((key) => (
                    key === "description" ? (
                        <textarea
                            key={key}
                            name={key}
                            value={form[key]}
                            onChange={handleChange}
                            placeholder={key}
                            required
                            className="w-full p-2 border border-gray-300 rounded"
                        />
                    ) : (
                        <input
                            key={key}
                            name={key}
                            value={form[key]}
                            onChange={handleChange}
                            placeholder={key}
                            type={
                                key === "price" || key === "stock"
                                    ? "number"
                                    : "text"
                            }
                            min={
                                key === "price" || key === "stock"
                                    ? "0"
                                    : undefined
                            }
                            required
                            className="w-full p-2 border border-gray-300 rounded"
                        />
                    )
                ))}

                <button
                    type="submit"
                    className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600"
                >
                    Update Product
                </button>

            </form>
        </div>
    );
}

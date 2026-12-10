
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";

const ProductDetails = () => {
    const { id } = useParams();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch single product
    const loadProduct = async () => {
        try {
            setLoading(true);
            setError("");

            const res = await api.get(`/products/${id}`);

            setProduct(res.data.product);

        } catch (error) {
            console.error("Error fetching product:", error);
            setError("Failed to load product details.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProduct();
    }, [id]);

    // Loading state
    if (loading) {
        return (
            <div className="p-8 text-center">
                Loading product details...
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="p-8 text-center">
                <p className="text-red-500 mb-4">{error}</p>

                <Link to="/" className="text-blue-600 underline">
                    Back to Home
                </Link>
            </div>
        );
    }

    // Product not found
    if (!product) {
        return (
            <div className="p-8 text-center">
                <p>Product not found.</p>

                <Link to="/" className="text-blue-600 underline">
                    Back to Home
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6">

            {/* Back Button */}
            <Link
                to="/"
                className="text-blue-600 hover:underline"
            >
                ← Back to Home
            </Link>

            {/* Product Details */}
            <div className="max-w-5xl mx-auto bg-white rounded-lg shadow-md p-6 mt-6">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                    {/* Product Image */}
                    <div className="flex items-center justify-center">
                        <img
                            src={product.image}
                            alt={product.title}
                            className="w-full h-80 object-contain"
                        />
                    </div>

                    {/* Product Information */}
                    <div>

                        <h1 className="text-3xl font-bold mb-4">
                            {product.title}
                        </h1>

                        <p className="text-gray-500 mb-3">
                            Category: {product.category}
                        </p>

                        <h2 className="text-2xl font-bold text-green-600 mb-4">
                            ₹{product.price}
                        </h2>

                        <h3 className="font-semibold text-lg mb-2">
                            Description
                        </h3>

                        <p className="text-gray-600 mb-5">
                            {product.description || "No description available."}
                        </p>

                        <p className="mb-6">
                            <span className="font-semibold">
                                Stock Available:
                            </span>{" "}
                            {product.stock}
                        </p>

                    </div>

                </div>

            </div>

        </div>
    );
};

export default ProductDetails;

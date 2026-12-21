
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";
import SimilarProducts from "../component/SimilarProducts";
import { addViewed } from "../utils/recentlyViewed";

const ProductDetails = () => {
    const { id } = useParams();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch single product
    useEffect(() => {
        const loadProduct = async () => {
            try {
                setLoading(true);
                setError("");

                const res = await api.get(`/products/${id}`);

                setProduct(res.data.product);
                addViewed(res.data.product._id);

            } catch (error) {
                console.error("Error fetching product:", error);
                setError("Failed to load product details.");
            } finally {
                setLoading(false);
            }
        };

        // "Similar products" links stay on this page, so go back to the top
        window.scrollTo(0, 0);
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

            <div className="max-w-6xl mx-auto">

                {/* Back Button */}
                <Link
                    to="/"
                    className="text-blue-600 hover:underline"
                >
                    ← Back to Home
                </Link>

            {/* Product Details */}
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 mt-4">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                    {/* Product Image */}
                    <div className="flex items-center justify-center bg-gray-50 rounded-lg p-4">
                        <img
                            src={product.image}
                            alt={product.title}
                            className="w-full h-80 object-contain"
                        />
                    </div>

                    {/* Product Information */}
                    <div>

                        <p className="text-xs uppercase tracking-wide text-gray-400 mb-1">
                            {product.category}
                        </p>

                        <h1 className="text-3xl font-bold text-gray-900 mb-3">
                            {product.title}
                        </h1>

                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                            ₹{product.price?.toLocaleString("en-IN")}
                        </h2>

                        <h3 className="font-semibold mb-1">
                            Description
                        </h3>

                        <p className="text-gray-600 mb-5">
                            {product.description || "No description available."}
                        </p>

                        {product.stock > 0 ? (
                            <p className="text-green-600 font-medium">
                                In stock ({product.stock} available)
                            </p>
                        ) : (
                            <p className="text-red-500 font-medium">
                                Out of stock
                            </p>
                        )}

                    </div>

                </div>

            </div>

            <div className="mt-8">
                <SimilarProducts key={id} productId={id} />
            </div>

            </div>

        </div>
    );
};

export default ProductDetails;

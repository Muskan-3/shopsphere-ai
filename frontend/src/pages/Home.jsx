
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

const Home = () => {
    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Fetch products with search and category filters
    const loadProducts = async () => {
        try {
            setLoading(true);
            setError("");

            const res = await api.get("/products", {
                params: {
                    search: search,
                    category: category
                }
            });

            setProducts(res.data.products);
        } catch (error) {
            console.error("Error fetching products:", error);
            setError("Failed to load products. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProducts();
    }, [search, category]);

    return (
        <div className="min-h-screen bg-gray-50 p-6">

            {/* Navbar */}
            <nav className="flex justify-between items-center mb-8">
                <Link to="/" className="text-2xl font-bold text-blue-600">
                    ShopSphere
                </Link>

                <div className="flex gap-4">
                    <Link to="/login" className="text-gray-700 hover:text-blue-600">
                        Login
                    </Link>

                    <Link to="/signup" className="text-gray-700 hover:text-blue-600">
                        Signup
                    </Link>
                </div>
            </nav>

            {/* Heading */}
            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold mb-2">
                    Welcome to ShopSphere
                </h1>

                <p className="text-gray-600">
                    Explore our latest products
                </p>
            </div>

            {/* Search and Category Filter */}
            <div className="flex flex-col md:flex-row gap-4 mb-8">

                <input
                    type="text"
                    placeholder="Search products..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="border border-gray-300 p-3 rounded-lg w-full"
                />

                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="border border-gray-300 p-3 rounded-lg w-full md:w-64"
                >
                    <option value="">All Categories</option>
                    <option value="Laptops">Laptops</option>
                    <option value="Mobiles">Mobiles</option>
                    <option value="Tablets">Tablets</option>
                </select>

            </div>

            {/* Product List */}
            {loading ? (
                <p className="text-center text-lg">Loading products...</p>
            ) : error ? (
                <p className="text-center text-red-500">{error}</p>
            ) : products.length === 0 ? (
                <p className="text-center text-gray-600">
                    No products found.
                </p>
            ) : (

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">

                    {products.map((product) => (

                        <div
                            key={product._id}
                            className="bg-white border rounded-lg shadow-sm p-4 hover:shadow-lg transition"
                        >

                            <Link to={`/product/${product._id}`}>

                                <img
                                    src={product.image}
                                    alt={product.title}
                                    className="w-full h-48 object-contain mb-4"
                                />

                                <h2 className="text-lg font-semibold mb-2">
                                    {product.title}
                                </h2>

                                <p className="text-gray-500 mb-2">
                                    {product.category}
                                </p>

                                <p className="text-xl font-bold text-green-600">
                                    ₹{product.price}
                                </p>

                            </Link>

                            <Link
                                to={`/product/${product._id}`}
                                className="block text-center bg-blue-600 text-white py-2 rounded-lg mt-4 hover:bg-blue-700"
                            >
                                View Details
                            </Link>

                        </div>

                    ))}

                </div>
            )}

        </div>
    );
};

export default Home;

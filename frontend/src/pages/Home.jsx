import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";

const CATEGORIES = [
    "Laptops",
    "Mobiles",
    "Tablets",
    "Headphones",
    "Smartwatches",
    "Cameras",
    "Monitors",
    "Accessories",
];

const Home = () => {
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [category, setCategory] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Id of the product currently being added to the cart
    const [addingId, setAddingId] = useState(null);
    // Feedback banner: { type: "success" | "error", text }
    const [notice, setNotice] = useState(null);

    // Wait 300ms after the user stops typing before searching
    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(search.trim()), 300);
        return () => clearTimeout(timer);
    }, [search]);

    // Fetch products whenever search or category changes
    useEffect(() => {
        let cancelled = false;

        const loadProducts = async () => {
            try {
                setLoading(true);
                setError("");

                const res = await api.get("/products", {
                    params: { search: debouncedSearch, category }
                });

                if (!cancelled) setProducts(res.data.products || []);
            } catch (err) {
                console.error("Product fetching error:", err);
                if (!cancelled) {
                    setProducts([]);
                    setError("Failed to load products. Please try again.");
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        loadProducts();

        // Ignore stale responses if filters change mid-request
        return () => {
            cancelled = true;
        };
    }, [debouncedSearch, category]);

    // Auto-hide the notice
    useEffect(() => {
        if (!notice) return;
        const timer = setTimeout(() => setNotice(null), 2500);
        return () => clearTimeout(timer);
    }, [notice]);

    // Add a product to the cart
    const handleAddToCart = async (product) => {
        const userId = localStorage.getItem("userId");

        if (!userId) {
            navigate("/login");
            return;
        }

        try {
            setAddingId(product._id);

            await api.post("/cart/add", {
                userId,
                productId: product._id
            });

            // Tell the Navbar to refresh the cart count
            window.dispatchEvent(new Event("cartUpdated"));

            setNotice({
                type: "success",
                text: `${product.title} added to cart`
            });
        } catch (err) {
            console.error("Add to cart error:", err);
            setNotice({
                type: "error",
                text: err.response?.data?.message || "Could not add to cart"
            });
        } finally {
            setAddingId(null);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
        <div className="max-w-6xl mx-auto p-6">

            {/* Add-to-cart feedback */}
            {notice && (
                <div
                    role="status"
                    className={`fixed top-20 right-6 z-50 px-4 py-3 rounded-md shadow-lg text-white ${
                        notice.type === "success" ? "bg-green-600" : "bg-red-600"
                    }`}
                >
                    {notice.text}
                </div>
            )}

            {/* Search and Category Filter */}
            <div className="flex flex-col md:flex-row gap-3 mb-6">

                <input
                    type="text"
                    placeholder="Search Products.."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="border border-gray-300 bg-white px-3 py-2 rounded-md flex-1 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />

                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="border border-gray-300 bg-white px-3 py-2 rounded-md outline-none focus:border-blue-500"
                >
                    <option value="">All Categories</option>
                    {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                            {c}
                        </option>
                    ))}
                </select>

            </div>

            {/* Product List */}
            {loading ? (

                <p className="text-center text-gray-500 py-10">
                    Loading products...
                </p>

            ) : error ? (

                <p className="text-center text-red-500 py-10">
                    {error}
                </p>

            ) : products.length === 0 ? (

                <p className="text-center text-gray-500 py-10">
                    No products found.
                </p>

            ) : (

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">

                    {products.map((product) => {
                        const outOfStock = !(product.stock > 0);
                        const adding = addingId === product._id;

                        return (
                            <div
                                key={product._id}
                                className="bg-white border border-gray-200 rounded-lg p-4 flex flex-col shadow-sm hover:shadow-md transition"
                            >

                                <Link to={`/product/${product._id}`} className="flex-1">

                                    <img
                                        src={product.image}
                                        alt={product.title}
                                        className="w-full h-44 object-contain mb-4"
                                    />

                                    <p className="text-xs uppercase tracking-wide text-gray-400">
                                        {product.category}
                                    </p>

                                    <h2 className="font-semibold text-gray-900">
                                        {product.title}
                                    </h2>

                                    <p className="text-lg font-semibold text-gray-900 mt-1">
                                        ₹{product.price?.toLocaleString("en-IN")}
                                    </p>

                                    {outOfStock && (
                                        <p className="text-sm text-red-500">
                                            Out of stock
                                        </p>
                                    )}

                                </Link>

                                <button
                                    onClick={() => handleAddToCart(product)}
                                    disabled={outOfStock || adding}
                                    className="w-full mt-3 bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                                >
                                    {adding ? "Adding..." : outOfStock ? "Out of stock" : "Add to Cart"}
                                </button>

                            </div>
                        );
                    })}

                </div>

            )}

        </div>
        </div>
    );
};

export default Home;

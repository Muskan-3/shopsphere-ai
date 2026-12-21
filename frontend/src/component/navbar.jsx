
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { clearSession, isAdmin } from "../utils/session";

export default function Navbar() {
    const navigate = useNavigate();

    const [cartCount, setCartCount] = useState(0);
    const userId = localStorage.getItem("userId");

    // Load cart items
    useEffect(() => {
        const loadCart = async () => {
            if (!userId) {
                setCartCount(0);
                return;
            }

            try {
                const res = await api.get(`/cart/${userId}`);

                const items = res.data.cart?.items || [];

                const total = items.reduce(
                    (sum, item) => sum + item.quantity,
                    0
                );

                setCartCount(total);

            } catch (error) {
                console.error("Error loading cart:", error);
                setCartCount(0);
            }
        };

        loadCart();

        // Listen for cart updates
        window.addEventListener("cartUpdated", loadCart);

        return () => {
            window.removeEventListener("cartUpdated", loadCart);
        };

    }, [userId]);

    // Logout function
    const logout = () => {
        clearSession();

        setCartCount(0);
        navigate("/login");
    };

    return (
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-x-5 gap-y-2">

                {/* Logo */}
                <Link to="/" className="text-xl font-bold text-gray-900">
                    ShopSphere <span className="text-blue-600">AI</span>
                </Link>

                {/* Cart + Authentication */}
                <div className="flex items-center gap-5 text-gray-700">

                    {isAdmin() && (
                        <Link to="/admin/products" className="hover:text-blue-600">
                            Admin
                        </Link>
                    )}

                    {userId && (
                        <Link to="/orders" className="hover:text-blue-600">
                            My Orders
                        </Link>
                    )}

                    <Link to="/cart" className="relative text-2xl" aria-label="Cart">
                        🛒
                        {cartCount > 0 && (
                            <span className="absolute -top-2 -right-3 bg-blue-600 text-white rounded-full text-xs w-5 h-5 flex items-center justify-center">
                                {cartCount}
                            </span>
                        )}
                    </Link>

                    {!userId ? (
                        <>
                            <Link to="/login" className="hover:text-blue-600">
                                Login
                            </Link>

                            <Link
                                to="/signup"
                                className="bg-blue-600 text-white px-4 py-1.5 rounded-md hover:bg-blue-700"
                            >
                                Signup
                            </Link>
                        </>
                    ) : (
                        <button onClick={logout} className="hover:text-red-600">
                            Logout
                        </button>
                    )}

                </div>

            </div>
        </nav>
    );
}

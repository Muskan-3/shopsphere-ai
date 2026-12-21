
import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

export default function Signup() {

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [msg, setMsg] = useState("");
    const [loading, setLoading] = useState(false);
    const [isError, setIsError] = useState(false);

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prevForm) => ({
            ...prevForm,
            [name]: value
        }));
    };

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();

        setMsg("");
        setIsError(false);
        setLoading(true);

        try {
            const res = await api.post("/auth/signup", form);

            setMsg(res.data.message);
            setIsError(false);

            // Clear form after successful signup
            setForm({
                name: "",
                email: "",
                password: ""
            });

        } catch (error) {

            console.error("Signup Error:", error);
            console.error("Error Response:", error.response?.data);

            setIsError(true);

            if (error.response) {
                setMsg(
                    error.response.data.message || "Signup failed"
                );
            } else if (error.request) {
                setMsg("Cannot connect to server. Please try again.");
            } else {
                setMsg(error.message || "Something went wrong");
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-[80vh] px-4">

            <div className="bg-white border border-gray-200 p-8 rounded-lg shadow-sm w-full max-w-sm">

                <h2 className="text-2xl font-bold text-center mb-1">
                    Create Account
                </h2>
                <p className="text-gray-500 text-center mb-6">
                    Sign up to start shopping
                </p>

                {msg && (
                    <div
                        className={`mb-4 text-center text-sm font-medium ${
                            isError ? "text-red-600" : "text-green-600"
                        }`}
                    >
                        {msg}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <input
                        type="text"
                        name="name"
                        placeholder="Enter your name"
                        value={form.name}
                        onChange={handleChange}
                        className="w-full border border-gray-300 px-3 py-2 rounded-md mb-4 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        required
                    />

                    <input
                        type="email"
                        name="email"
                        placeholder="Enter your email"
                        value={form.email}
                        onChange={handleChange}
                        className="w-full border border-gray-300 px-3 py-2 rounded-md mb-4 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        required
                    />

                    <input
                        type="password"
                        name="password"
                        placeholder="Password (at least 8 characters)"
                        value={form.password}
                        onChange={handleChange}
                        className="w-full border border-gray-300 px-3 py-2 rounded-md mb-4 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        required
                        minLength={8}
                    />

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
                    >
                        {loading ? "Creating Account..." : "Sign Up"}
                    </button>

                </form>

                <p className="text-sm text-gray-500 text-center mt-5">
                    Already have an account?{" "}
                    <Link to="/login" className="text-blue-600 hover:underline">
                        Login
                    </Link>
                </p>

            </div>

        </div>
    );
}

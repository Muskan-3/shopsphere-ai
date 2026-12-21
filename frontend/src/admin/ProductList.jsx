
import { useEffect, useState } from "react";
import api from "../api/axios";
import { Link } from "react-router-dom";

export default function ProductList() {

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Changing this loads the products again
    const [reloadKey, setReloadKey] = useState(0);

    // Load all products
    useEffect(() => {
        const loadProducts = async () => {
            try {
                const response = await api.get("/products");

                const productData = Array.isArray(response.data)
                    ? response.data
                    : response.data.products;

                setProducts(
                    Array.isArray(productData) ? productData : []
                );

            } catch (err) {
                console.error("Load products error:", err);

                setError(
                    err.response?.data?.message ||
                    "Failed to load products"
                );

            } finally {
                setLoading(false);
            }
        };

        loadProducts();
    }, [reloadKey]);

    // Delete product
    const deletedProduct = async (id) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this product?"
        );

        if (!confirmDelete) return;

        try {
            await api.delete(`/products/delete/${id}`);

            alert("Product deleted successfully!");

            setReloadKey((key) => key + 1);

        } catch (err) {
            console.error("Delete product error:", err);

            alert(
                err.response?.data?.message ||
                "Failed to delete product"
            );
        }
    };

    if (loading) {
        return (
            <p className="text-center mt-10">
                Loading products...
            </p>
        );
    }

    if (error) {
        return (
            <p className="text-center text-red-500 mt-10">
                {error}
            </p>
        );
    }

    return (
        <div className="max-w-4xl mx-auto mt-10">

            <div className="flex justify-between items-center mb-6">

                <h2 className="text-2xl font-bold">
                    Product List
                </h2>

                <Link
                    to="/admin/products/add"
                    className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                >
                    Add New Product
                </Link>

            </div>

            <table className="w-full table-auto border-collapse border border-gray-200">

                <thead>
                    <tr className="bg-gray-100">

                        <th className="border border-gray-200 px-4 py-2">
                            Title
                        </th>

                        <th className="border border-gray-200 px-4 py-2">
                            Price
                        </th>

                        <th className="border border-gray-200 px-4 py-2">
                            Stock
                        </th>

                        <th className="border border-gray-200 px-4 py-2">
                            Actions
                        </th>

                    </tr>
                </thead>

                <tbody>

                    {products.length === 0 ? (
                        <tr>
                            <td colSpan="4" className="text-center p-4">
                                No products found.
                            </td>
                        </tr>
                    ) : (

                        products.map((product) => {

                            const productId = product._id || product.id;

                            return (
                                <tr key={productId} className="text-center">

                                    <td className="border border-gray-200 px-4 py-2">
                                        {product.title}
                                    </td>

                                    <td className="border border-gray-200 px-4 py-2">
                                        ₹{product.price}
                                    </td>

                                    <td className="border border-gray-200 px-4 py-2">
                                        {product.stock}
                                    </td>

                                    <td className="border border-gray-200 px-4 py-2">

                                        <Link
                                            to={`/admin/products/edit/${productId}`}
                                            className="text-blue-500 hover:underline mr-3"
                                        >
                                            Edit
                                        </Link>

                                        <button
                                            onClick={() => deletedProduct(product._id)}
                                            className="text-red-500 hover:underline"
                                        >
                                            Delete
                                        </button>

                                    </td>

                                </tr>
                            );
                        })

                    )}

                </tbody>

            </table>

        </div>
    );
}

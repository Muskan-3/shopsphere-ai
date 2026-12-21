import { Link } from "react-router-dom";

// The product card used on every page. "children" goes below the product link.
export default function ProductCard({ product, children }) {
    return (
        <div className="min-w-0 bg-white border border-gray-200 rounded-lg p-4 flex flex-col shadow-sm hover:shadow-md transition">

            <Link to={`/product/${product._id}`} className="flex-1">

                <img
                    src={product.image}
                    alt={product.title}
                    className="w-full h-44 object-contain mb-4"
                />

                <p className="text-xs uppercase tracking-wide text-gray-400">
                    {product.category}
                </p>

                <h2 className="font-semibold text-gray-900 break-words">
                    {product.title}
                </h2>

                <p className="text-lg font-semibold text-gray-900 mt-1">
                    ₹{product.price?.toLocaleString("en-IN")}
                </p>

                {!(product.stock > 0) && (
                    <p className="text-sm text-red-500">
                        Out of stock
                    </p>
                )}

            </Link>

            {children}

        </div>
    );
}

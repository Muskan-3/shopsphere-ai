import ProductCard from "./ProductCard";

// A titled row of product cards, with placeholder cards while loading
export default function ProductRow({ title, products, loading, emptyText }) {
    if (!loading && products.length === 0 && !emptyText) {
        return null;
    }

    return (
        <section className="mb-8">

            <h2 className="text-xl font-bold text-gray-900 mb-4">{title}</h2>

            {!loading && products.length === 0 ? (
                <p className="text-gray-500">{emptyText}</p>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5" aria-busy={loading}>
                    {loading
                        ? [1, 2, 3, 4].map((n) => (
                            <div
                                key={n}
                                className="h-72 bg-gray-200 rounded-lg animate-pulse"
                            />
                        ))
                        : products.map((product) => (
                            <ProductCard key={product._id} product={product} />
                        ))}
                </div>
            )}

        </section>
    );
}

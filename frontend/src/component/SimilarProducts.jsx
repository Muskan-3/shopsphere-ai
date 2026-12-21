import { useEffect, useState } from "react";
import api from "../api/axios";
import ProductRow from "./ProductRow";

// Render with key={productId}, so the state resets when the product changes
export default function SimilarProducts({ productId }) {
    const [products, setProducts] = useState([]);
    const [status, setStatus] = useState("loading"); // "loading" | "done" | "error"

    useEffect(() => {
        let cancelled = false;

        api.get(`/products/${productId}/similar`)
            .then((res) => {
                if (cancelled) return;
                setProducts(res.data.products || []);
                setStatus("done");
            })
            .catch((err) => {
                console.error("Similar products error:", err);
                if (!cancelled) setStatus("error");
            });

        return () => {
            cancelled = true;
        };
    }, [productId]);

    // This row is an extra: if it fails, the product page works without it
    if (status === "error") return null;

    return (
        <ProductRow
            title="Similar products"
            products={products}
            loading={status === "loading"}
            emptyText="No similar products right now."
        />
    );
}

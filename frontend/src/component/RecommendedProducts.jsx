import { useEffect, useState } from "react";
import api from "../api/axios";
import { getViewed } from "../utils/recentlyViewed";
import ProductRow from "./ProductRow";

// For logged-in users. Shows nothing when there is nothing to recommend.
export default function RecommendedProducts() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;

        api.get("/recommendations", {
            params: { viewed: getViewed().join(",") || undefined }
        })
            .then((res) => {
                if (!cancelled) setProducts(res.data.products || []);
            })
            .catch((err) => console.error("Recommendations error:", err))
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    return (
        <ProductRow
            title="Recommended for you"
            products={products}
            loading={loading}
        />
    );
}

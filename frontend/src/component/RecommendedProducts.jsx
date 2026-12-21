import { useEffect, useState } from "react";
import api from "../api/axios";
import { getViewed, VIEWED_KEY } from "../utils/recentlyViewed";
import { getToken } from "../utils/session";
import ProductRow from "./ProductRow";

// The recommender can take longer than the API waits for it when it has been
// idle. It is awake shortly after, so one more try usually gets a real answer.
const RETRY_DELAY_MS = 3000;

// For logged-in users. Shows nothing when there is nothing to recommend.
export default function RecommendedProducts() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        let requested = null;
        let retryTimer;

        const load = async (isRetry = false) => {
            const viewed = getViewed().join(",");
            requested = viewed;
            clearTimeout(retryTimer);

            try {
                const res = await api.get("/recommendations", {
                    params: { viewed: viewed || undefined }
                });

                // Ignore the answer if a newer request has started
                if (cancelled || requested !== viewed) return;

                setProducts(res.data.products || []);

                if (res.data.source === "fallback" && viewed && !isRetry) {
                    retryTimer = setTimeout(() => load(true), RETRY_DELAY_MS);
                }
            } catch (err) {
                console.error("Recommendations error:", err);
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        // Products can be opened in another tab, or this page can be restored by
        // the Back button without loading again. Refresh if the list has changed.
        const refresh = () => {
            if (getToken() && getViewed().join(",") !== requested) load();
        };

        const handleStorage = (event) => {
            if (event.key === VIEWED_KEY) refresh();
        };

        load();

        window.addEventListener("storage", handleStorage);
        window.addEventListener("pageshow", refresh);

        return () => {
            cancelled = true;
            clearTimeout(retryTimer);
            window.removeEventListener("storage", handleStorage);
            window.removeEventListener("pageshow", refresh);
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

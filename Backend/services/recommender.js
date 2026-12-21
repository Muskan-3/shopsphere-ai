const TIMEOUT_MS = 4000;

let warnedNotConfigured = false;

// Calls the Python recommender. Returns product ids, best first, or null if the
// service is not configured, down, slow or answers with an error.
const request = async (path, options = {}) => {
    const { RECOMMENDER_URL, RECOMMENDER_API_KEY } = process.env;

    if (!RECOMMENDER_URL || !RECOMMENDER_API_KEY) {
        if (!warnedNotConfigured) {
            console.warn("RECOMMENDER_URL or RECOMMENDER_API_KEY is not set, using fallback");
            warnedNotConfigured = true;
        }

        return null;
    }

    try {
        const response = await fetch(
            `${RECOMMENDER_URL.trim().replace(/\/+$/, "")}${path}`,
            {
                ...options,
                headers: {
                    "Content-Type": "application/json",
                    "X-API-Key": RECOMMENDER_API_KEY
                },
                signal: AbortSignal.timeout(TIMEOUT_MS)
            }
        );

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const { products } = await response.json();

        return products.map((product) => product.id);
    } catch (error) {
        console.error("Recommender unavailable, using fallback:", error.message);
        return null;
    }
};

export const fetchSimilarIds = (productId, limit) =>
    request(`/similar/${productId}?limit=${limit}`);

export const fetchRecommendedIds = (productIds, limit) =>
    request("/recommend", {
        method: "POST",
        body: JSON.stringify({ productIds, limit })
    });

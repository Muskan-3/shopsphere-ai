// Origins that browsers may call this API from.
const allowedOrigins = (process.env.CORS_ORIGIN || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);

const isProduction =
    process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);

if (!isProduction) {
    allowedOrigins.push("http://localhost:5173");
} else if (allowedOrigins.length === 0) {
    console.warn("CORS_ORIGIN is not set, so browsers will block the frontend.");
}

export default { origin: allowedOrigins };

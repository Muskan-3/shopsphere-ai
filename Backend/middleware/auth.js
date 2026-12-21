import jwt from "jsonwebtoken";

// Requires a valid "Authorization: Bearer <token>" header and sets req.user.
export const auth = (req, res, next) => {
    if (!process.env.JWT_SECRET) {
        console.error("JWT_SECRET is not set, so tokens cannot be verified.");

        return res.status(500).json({
            message: "Server error"
        });
    }

    const [scheme, token] = (req.headers.authorization || "").split(" ");

    if (scheme.toLowerCase() !== "bearer" || !token) {
        return res.status(401).json({
            message: "Authentication required"
        });
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ["HS256"]
        });

        // Tokens issued before roles existed have no role: treat them as "user".
        req.user = { id: payload.id, role: payload.role || "user" };
    } catch {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }

    next();
};

// Use after auth.
export const requireAdmin = (req, res, next) => {
    if (req.user?.role !== "admin") {
        return res.status(403).json({
            message: "Admin access required"
        });
    }

    next();
};

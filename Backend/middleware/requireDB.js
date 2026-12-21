import connectDB from "../config/db.js";

// Makes sure MongoDB is connected before a route runs.
const requireDB = async (req, res, next) => {
    try {
        await connectDB();
    } catch (error) {
        // Details stay in the server logs: they can include database hostnames.
        console.error("MongoDB connection failed:", error.message);

        return res.status(500).json({
            message: "Database connection failed"
        });
    }

    next();
};

export default requireDB;

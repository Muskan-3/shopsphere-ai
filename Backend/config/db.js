import mongoose from "mongoose";

// Shared by all requests that arrive while a connection is being opened.
let connecting = null;

const openConnection = async () => {
    if (!process.env.MONGO_URI) {
        throw new Error(
            "MONGO_URI is not set. Add it to Backend/.env locally, or to the Vercel project's environment variables."
        );
    }

    // After a serverless container is frozen and resumed, Mongoose reports the
    // connection as disconnected while its old client still exists. Close that
    // client so its sockets are not leaked. Its listeners go first, otherwise
    // closing it would mark the new connection as disconnected.
    const staleClient = mongoose.connection.client;

    if (staleClient) {
        staleClient.removeAllListeners();
        staleClient.close().catch(() => {});
    }

    await mongoose.connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 5000,
        bufferCommands: false
    });

    console.log("MongoDB connected successfully");
};

// Resolves once MongoDB is connected and rejects if it cannot connect.
// A failed attempt is not cached, so the next request tries again.
const connectDB = async () => {
    if (mongoose.connection.readyState === 1) {
        return;
    }

    if (!connecting) {
        connecting = openConnection().finally(() => {
            connecting = null;
        });
    }

    await connecting;
};

export default connectDB;

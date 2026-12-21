import { Navigate, Outlet } from "react-router-dom";
import { getToken, isAdmin } from "../utils/session";

// Logged-out visitors go to /login. With adminOnly, other users go to /.
export default function ProtectedRoute({ adminOnly = false }) {
    if (!getToken()) {
        return <Navigate to="/login" replace />;
    }

    if (adminOnly && !isAdmin()) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}

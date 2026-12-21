
import {
    createBrowserRouter,
    Outlet,
    RouterProvider
} from "react-router-dom";

import Navbar from "./component/navbar";
import ProtectedRoute from "./component/ProtectedRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ProductDetails from "./pages/ProductDetails";

import AddProduct from "./admin/AddProduct";
import EditProducts from "./admin/EditProduct";
import ProductList from "./admin/ProductList";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
// Layout
function Layout() {
    return (
        <>
            <Navbar />
            <Outlet />
        </>
    );
}

// Router Configuration
const router = createBrowserRouter([
    {
        element: <Layout />,
        children: [
            // User Routes
            { path: "/", element: <Home /> },
            { path: "/login", element: <Login /> },
            { path: "/signup", element: <Signup /> },
            { path: "/product/:id", element: <ProductDetails /> },

            // Logged-in users only
            {
                element: <ProtectedRoute />,
                children: [
                    { path: "/cart", element: <Cart /> },
                    { path: "/checkout", element: <Checkout /> },
                    { path: "/orders", element: <Orders /> },
                ]
            },

            // Admin Routes
            {
                element: <ProtectedRoute adminOnly />,
                children: [
                    { path: "/admin/products", element: <ProductList /> },
                    { path: "/admin/products/add", element: <AddProduct /> },
                    { path: "/admin/products/edit/:id", element: <EditProducts /> },
                ]
            },
        ]
    }
]);

export default function App() {
    return <RouterProvider router={router} />;
}

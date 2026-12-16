
import {
    createBrowserRouter,
    Outlet,
    RouterProvider
} from "react-router-dom";

import Navbar from "./component/navbar";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ProductDetails from "./pages/ProductDetails";

import AddProduct from "./admin/AddProduct";
import EditProducts from "./admin/EditProduct";
import ProductList from "./admin/ProductList";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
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

            // Admin Routes
            { path: "/admin/products", element: <ProductList /> },
            { path: "/admin/products/add", element: <AddProduct /> },
            { path: "/admin/products/edit/:id", element: <EditProducts /> },
            { path: "/cart", element: <Cart /> },
            { path: "/checkout", element: <Checkout /> },
        ]
    }
]);

export default function App() {
    return <RouterProvider router={router} />;
}

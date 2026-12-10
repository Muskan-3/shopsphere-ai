
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ProductDetails from "./pages/ProductDetails";

import AddProduct from "./admin/AddProduct";
import EditProducts from "./admin/EditProduct";
import ProductList from "./admin/ProductList";

const router = createBrowserRouter([
    { path: "/", element: <Home /> },
    { path: "/login", element: <Login /> },
    { path: "/signup", element: <Signup /> },
    { path: "/product/:id", element: <ProductDetails /> },

    // Admin Routes
    { path: "/admin/products", element: <ProductList /> },
    { path: "/admin/products/add", element: <AddProduct /> },
    { path: "/admin/products/edit/:id", element: <EditProducts /> },
]);

export default function App() {
    return <RouterProvider router={router} />;
}

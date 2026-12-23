
import { createBrowserRouter, Navigate } from "react-router-dom";

import Register from "../pages/Register";
import Login from "../pages/Login";
import Profile from "../pages/Profile";
import Dashboard from "../pages/Dashboard";
import AddTask from "../pages/AddTask";

import Private from "./Private";
import Public from "./Public";

import ErrorPage from "../components/ErrorPage";
import EditTask from "../pages/EditTask";

const Router = createBrowserRouter([
    {
        path: "/",
        element: <Navigate to="/profile" replace />,
    },

    // Public Routes
    {
        element: <Public />,
        errorElement: <ErrorPage />,
        children: [
            {
                path: "/register",
                element: <Register />,
            },
            {
                path: "/login",
                element: <Login />,
            },
        ],
    },

    // Private Routes
    {
        element: <Private />,
        errorElement: <ErrorPage />,
        children: [
            {
                path: "/profile",
                element: <Profile />,
            },
            {
                path: "/dashboard",
                element: <Dashboard />,
            },
            {
                path: "/tasks/add",
                element: <AddTask />,
            },
            {
                path:"/tasks/edit/:id",
                element:<EditTask/>
            },
        ],
    },
]);

export default Router;

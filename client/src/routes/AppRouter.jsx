import { createBrowserRouter } from "react-router-dom";

import AuthLayout from "@/layouts/AuthLayout";
// import DashboardLayout from "@/layouts/DashboardLayout";

import LoginPage from "@/pages/Auth/login/index";
import RegisterPage from "@/pages/Auth/Register/index";

// import DashboardPage from "@/pages/Dashboard/DashboardPage";

import NotFoundPage from "@/pages/Errors/NotFound";

import ProtectedRoute from "./ProtectedRoute";
import PublicRoute from "./PublicRoute";

const router = createBrowserRouter([
    {
        element: <PublicRoute />,
        children: [
            {
                element: <AuthLayout />,
                children: [
                    {
                        path: "/login",
                        element: <LoginPage />,
                    },
                    {
                        path: "/register",
                        element: <RegisterPage />,
                    },
                ],
            },
        ],
    },
    // {
    //     element: <ProtectedRoute />,
    //     children: [
    //         {
    //             element: <DashboardLayout />,
    //             children: [
    //                 {
    //                     path: "/",
    //                     element: <DashboardPage />,
    //                 },
    //             ],
    //         },
    //     ],
    // },
    {
        path: "*",
        element: <NotFoundPage />,
    },
]);

export default router;
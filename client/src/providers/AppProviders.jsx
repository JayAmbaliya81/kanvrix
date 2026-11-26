import { RouterProvider } from "react-router-dom";
import { Toaster } from "sonner";

import QueryProvider from "@/providers/QueryProvider";
import AuthProvider from "@/contexts/AuthContext.jsx";
import router from "@/routes/AppRouter";

function AppProviders() {
    return (
        <QueryProvider>
            <AuthProvider>
                <RouterProvider router={router} />

                <Toaster
                    position="top-right"
                    richColors
                    closeButton
                    theme="dark"
                />
            </AuthProvider>
        </QueryProvider>
    );
}

export default AppProviders;
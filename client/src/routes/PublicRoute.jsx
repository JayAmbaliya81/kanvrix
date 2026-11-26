import { Navigate, Outlet } from "react-router-dom";

import Spinner from "@/components/ui/Spinner";

import ROUTES from "@/constants/routes";

import { useAuth } from "@/hooks/useAuth";

export default function PublicRoute() {
    const { isAuthenticated, isLoading } = useAuth();
  

    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <Spinner size={32} />
            </div>
        );
    }

    if (isAuthenticated) {
        return (
            <Navigate
                replace
                to={ROUTES.DASHBOARD}
            />
        );
    }

    return <Outlet />;
}
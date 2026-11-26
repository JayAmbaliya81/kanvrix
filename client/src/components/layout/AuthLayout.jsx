import { Outlet } from "react-router-dom";

function AuthLayout() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-zinc-950">
            <Outlet />
        </main>
    );
}

export default AuthLayout;
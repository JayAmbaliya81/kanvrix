import { Outlet } from "react-router-dom";

export default function DashboardLayout() {
    return (
        <main className="min-h-screen bg-zinc-950 text-zinc-100">
            <Outlet />
        </main>
    );
}
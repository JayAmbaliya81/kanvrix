import { Outlet } from "react-router-dom";

export default function AppLayout() {
    return (
        <main className="min-h-screen bg-zinc-950 text-zinc-100 m-10">
            <Outlet />
        </main>
    );
}
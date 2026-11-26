import { Link } from "react-router-dom";
import { ArrowLeft, Home, RefreshCw } from "lucide-react";
import ROUTES from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";

export default function ErrorScreen({ status, title, description, icon: Icon, retry = false }) {
    const { isAuthenticated } = useAuth();
    const home = isAuthenticated ? ROUTES.DASHBOARD : ROUTES.LOGIN;

    return (
        <main className="flex min-h-screen items-center justify-center bg-zinc-950 px-6 py-16 text-zinc-100">
            <section aria-labelledby="error-title" className="w-full max-w-lg text-center">
                <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900 text-zinc-400">
                    <Icon className="size-8" aria-hidden="true" />
                </div>
                <p className="mb-3 text-sm font-semibold tracking-widest text-zinc-500">ERROR {status}</p>
                <h1 id="error-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
                <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-zinc-400">{description}</p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                    <Link to={home} replace className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-4 py-2.5 text-sm font-medium text-zinc-950 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4">
                        <Home className="size-4" aria-hidden="true" />
                        {isAuthenticated ? "Go to dashboard" : "Go to login"}
                    </Link>
                    {retry ? (
                        <button type="button" onClick={() => window.location.reload()} className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 px-4 py-2.5 text-sm font-medium hover:bg-zinc-900">
                            <RefreshCw className="size-4" aria-hidden="true" /> Try again
                        </button>
                    ) : (
                        <button type="button" onClick={() => window.history.back()} className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 px-4 py-2.5 text-sm font-medium hover:bg-zinc-900">
                            <ArrowLeft className="size-4" aria-hidden="true" /> Go back
                        </button>
                    )}
                </div>
            </section>
        </main>
    );
}

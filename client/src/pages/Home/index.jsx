import { Link } from "react-router-dom";
import { Layers, FolderKanban, ListTodo } from "lucide-react";

import { APP_NAME } from "@/constants/app";
import ROUTES from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";

const features = [
    {
        icon: Layers,
        title: "Organize your work",
        description: "Bring your teams and workspaces together under one organization.",
    },
    {
        icon: FolderKanban,
        title: "Manage projects",
        description: "Keep projects organized and give your team a shared view of the work.",
    },
    {
        icon: ListTodo,
        title: "Track every task",
        description: "Follow task progress, priorities and discussions from start to finish.",
    },
];

const primaryLink = "inline-flex items-center justify-center rounded-lg bg-zinc-100 px-5 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-300 focus-visible:outline focus-visible:outline-offset-4 focus-visible:outline-zinc-300";
const secondaryLink = "inline-flex items-center justify-center rounded-lg border border-zinc-700 px-5 py-3 text-sm font-medium text-zinc-100 transition hover:bg-zinc-800 focus-visible:outline focus-visible:outline-offset-4 focus-visible:outline-zinc-300";

export default function HomePage() {
    const { isAuthenticated, isLoading } = useAuth();

    const primaryAction = isAuthenticated ? ROUTES.DASHBOARD : ROUTES.REGISTER;
    const primaryLabel = isAuthenticated ? "Go to dashboard" : "Get started";

    return (
        <div className="flex min-h-screen flex-col bg-zinc-950 text-zinc-100">
            <header className="border-b border-zinc-800">
                <nav aria-label="Main navigation" className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">
                    <Link to={ROUTES.ROOT} className="inline-flex items-center gap-3 text-xl font-semibold focus-visible:outline focus-visible:outline-offset-4 focus-visible:outline-zinc-400">
                        <span className="rounded-xl border border-zinc-700 p-2">
                            <Layers aria-hidden="true" className="size-5" />
                        </span>
                        {APP_NAME}
                    </Link>
                    <div className="flex items-center gap-3">
                        {!isLoading && (
                            isAuthenticated ? (
                                <Link to={ROUTES.DASHBOARD} className={primaryLink}>Dashboard</Link>
                            ) : (
                                <>
                                    <Link to={ROUTES.LOGIN} className={secondaryLink}>Log in</Link>
                                    <Link to={ROUTES.REGISTER} className={primaryLink}>Sign up</Link>
                                </>
                            )
                        )}
                    </div>
                </nav>
            </header>

            <main className="mx-auto w-full max-w-6xl flex-1 px-5 sm:px-8">
                <section className="mx-auto max-w-3xl py-20 text-center sm:py-28">
                    <span className="inline-flex rounded-full border border-zinc-700 px-4 py-1.5 text-xs font-medium text-zinc-300">
                        Your work, organized
                    </span>
                    <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-6xl">
                        Make room for meaningful work.
                    </h1>
                    <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
                        Bring your organizations, workspaces, projects and tasks together in one place. Stay organized and move work forward with {APP_NAME}.
                    </p>
                    <div className="mt-9 flex min-h-12 flex-wrap items-center justify-center gap-3">
                        {isLoading ? (
                            <span role="status" className="text-sm text-zinc-400">Checking your session…</span>
                        ) : (
                            <>
                                <Link to={primaryAction} className={primaryLink}>{primaryLabel}</Link>
                                {!isAuthenticated && <Link to={ROUTES.LOGIN} className={secondaryLink}>Log in</Link>}
                            </>
                        )}
                    </div>
                </section>

                <section aria-labelledby="features-heading" className="border-t border-zinc-800 py-12 sm:py-16">
                    <h2 id="features-heading" className="mb-8 text-2xl font-semibold tracking-tight">
                        Everything you need to organize your work
                    </h2>
                    <div className="grid gap-4 md:grid-cols-3">
                        {features.map(({ icon: Icon, title, description }) => (
                            <article key={title} className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
                                <span className="inline-flex rounded-xl border border-zinc-700 bg-zinc-950 p-3">
                                    <Icon aria-hidden="true" className="size-6 text-zinc-300" />
                                </span>
                                <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{description}</p>
                            </article>
                        ))}
                    </div>
                </section>
            </main>

            <footer className="border-t border-zinc-800">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-sm text-zinc-400 sm:px-8">
                    <span>{APP_NAME} · Workspace management</span>
                    <span>© {new Date().getFullYear()} {APP_NAME}</span>
                </div>
            </footer>
        </div>
    );
}

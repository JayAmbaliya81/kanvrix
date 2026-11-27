import { Link } from "react-router-dom";
import { Layers, FolderKanban, ListTodo } from "lucide-react";
import ROUTES from "@/constants/routes";
import RegisterForm from "./RegisterForm";

export default function RegisterPage() {
    return (
        <main className="min-h-screen bg-zinc-950 text-zinc-100 px-4 py-8 sm:px-8 lg:flex lg:items-center lg:justify-center">
            <div className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 lg:grid-cols-2">
                <aside className="hidden flex-col justify-between border-r border-zinc-800 bg-zinc-950 p-10 lg:flex">
                    <div className="flex items-center gap-3 text-xl font-semibold"><span className="rounded-xl border border-zinc-700 p-2"><Layers className="size-6" /></span>Kanvrix</div>
                    <div className="space-y-6 py-12">
                        <div className="text-xs font-medium uppercase tracking-widest text-zinc-400">Your work, organized</div>
                        <h2 className="text-4xl font-semibold tracking-tight">Make room for meaningful work.</h2>
                        <p className="text-sm leading-relaxed text-zinc-400">Bring your organizations, workspaces, projects and tasks together in one place.</p>
                        <div className="space-y-3">
                            {[ [Layers, "Organize your workspaces"], [FolderKanban, "Manage your projects"], [ListTodo, "Keep track of tasks"] ].map(([Icon, label]) => (
                                <div key={label} className="flex items-center gap-3 rounded-xl border border-zinc-800 p-4 text-sm text-zinc-300"><Icon className="size-5 shrink-0 text-zinc-400" />{label}</div>
                            ))}
                        </div>
                    </div>
                    <p className="text-xs text-zinc-500">Kanvrix · Workspace management</p>
                </aside>
                <section className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">
                    <div className="mb-8 flex items-center gap-2 font-semibold lg:hidden"><Layers className="size-5" />Kanvrix</div>
                    <header className="mb-8">
                        <h1 className="text-3xl font-semibold tracking-tight">Create your account</h1>
                        <p className="mt-2 text-sm text-zinc-400">Get started with your Kanvrix workspace.</p>
                    </header>
                    <RegisterForm />
                    <p className="mt-6 border-t border-zinc-800 pt-6 text-center text-sm text-zinc-400">Already have an account?{" "}<Link to={ROUTES.LOGIN} className="font-medium text-zinc-100 underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-zinc-400">Sign in</Link></p>
                </section>
            </div>
        </main>
    );
}

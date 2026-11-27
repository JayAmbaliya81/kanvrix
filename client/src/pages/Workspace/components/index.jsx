import { Link, useParams } from "react-router-dom";
import { useWorkspaces } from "@/hooks/workspace/useWorkspace";
import WorkspaceList from "./WorkspaceList";

export default function WorkspacePage() {
    const { organizationId } = useParams();
    const { data, isLoading, isError, refetch } = useWorkspaces(organizationId);
    const workspaces = data?.docs ?? [];
    const createUrl = `/organizations/${organizationId}/workspaces/create`;
    return (
        <main className="mx-auto max-w-7xl space-y-8 p-4 sm:p-6 lg:p-8">
            <Link to={`/organizations/${organizationId}`} className="text-sm text-zinc-400 hover:text-zinc-100">← Back to organization</Link>
            <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div><p className="mb-2 text-xs font-medium uppercase tracking-widest text-zinc-500">Organization / Workspaces</p><h1 className="text-3xl font-semibold tracking-tight">Workspaces</h1><p className="mt-2 text-sm text-zinc-400">Organize your projects and manage your workspaces.</p></div>
                <Link to={createUrl} className="rounded-lg bg-zinc-100 px-4 py-2.5 text-center text-sm font-medium text-zinc-900 hover:bg-zinc-200">+ Create workspace</Link>
            </header>
            {!isLoading && !isError && <div className="grid gap-3 sm:grid-cols-3">
                {[["Workspaces on this page", workspaces.length], ["Private", workspaces.filter(w => w.visibility === "PRIVATE").length], ["Public", workspaces.filter(w => w.visibility === "PUBLIC").length]].map(([label, count]) => <div key={label} className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5"><p className="text-sm text-zinc-400">{label}</p><p className="mt-2 text-3xl font-semibold tabular-nums">{count}</p></div>)}
            </div>}
            {isError ? <div role="alert" className="rounded-xl border border-zinc-800 p-8 text-center"><p>Unable to load workspaces.</p><button onClick={() => refetch()} className="mt-3 rounded-lg border border-zinc-700 px-4 py-2 text-sm">Try again</button></div> : <WorkspaceList workspaces={workspaces} isLoading={isLoading} createUrl={createUrl} />}
        </main>
    );
}

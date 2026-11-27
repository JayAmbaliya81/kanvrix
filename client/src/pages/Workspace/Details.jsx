import { Link, useParams } from "react-router-dom";
import EmptyState from "@/components/ui/EmptyState";
import PageLoader from "@/components/ui/PageLoader";
import { useWorkspace } from "@/hooks/workspace/useWorkspace";

export default function WorkspaceDetailsPage() {
    const { workspaceId } = useParams();
    const { data, isLoading, isError, refetch } = useWorkspace(workspaceId);
    if (isLoading) return <PageLoader />;
    if (isError) return <div className="p-6"><EmptyState title="Unable to load workspace" /><button onClick={() => refetch()} className="rounded-lg border border-zinc-700 px-4 py-2">Try again</button></div>;
    if (!data) return <EmptyState title="Workspace not found" description="The requested workspace does not exist." />;
    const organizationId = typeof data.organizationId === "object" ? data.organizationId?._id : data.organizationId;
    return <main className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6 lg:p-8">
        <Link to={organizationId ? `/organizations/${organizationId}/workspaces` : "/organizations"} className="text-sm text-zinc-400 hover:text-zinc-100">← {organizationId ? "Back to workspaces" : "Back to organizations"}</Link>
        <section className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/40">
            <div className="h-24 border-b border-zinc-800 bg-gradient-to-r from-zinc-800 to-zinc-900" />
            <div className="relative space-y-4 p-5 sm:p-6"><div className="-mt-12 grid h-16 w-16 place-items-center rounded-xl border-4 border-zinc-900 bg-zinc-800 text-2xl font-semibold"><span className="h-5 w-5 rounded" style={{backgroundColor:data.color}} />{data.name?.slice(0,1).toUpperCase()}</div>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><h1 className="break-words text-3xl font-semibold tracking-tight">{data.name}</h1><p className="mt-1 break-all text-sm text-zinc-400">/{data.slug}</p></div><Link to={`/workspaces/${workspaceId}/edit`} className="rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-center text-sm hover:bg-zinc-800">Edit workspace</Link></div>
            </div>
        </section>
        <section className="rounded-xl border border-zinc-800 p-5 sm:p-6"><h2 className="text-lg font-semibold">Workspace overview</h2><p className="mt-1 text-sm text-zinc-400">General information and settings.</p><div className="mt-5 grid gap-3 sm:grid-cols-2">{[["Visibility", data.visibility || "Not specified"], ["Created", data.createdAt && !Number.isNaN(new Date(data.createdAt).getTime()) ? new Date(data.createdAt).toLocaleString() : "Not available"]].map(([label,value]) => <div key={label} className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4"><p className="text-xs uppercase tracking-wide text-zinc-500">{label}</p><p className="mt-2 text-sm text-zinc-200">{value}</p></div>)}</div><h3 className="mt-6 text-sm font-medium">Description</h3><p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-zinc-400">{data.description || "No description provided."}</p></section>
        <section className="flex flex-col gap-4 rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"><div><h2 className="text-lg font-semibold">Projects</h2><p className="mt-1 text-sm text-zinc-400">Explore and manage projects in this workspace.</p></div><Link to={`/workspaces/${workspaceId}/projects`} className="rounded-lg bg-zinc-100 px-4 py-2.5 text-center text-sm font-medium text-zinc-900 hover:bg-zinc-200">View projects →</Link></section>
    </main>;
}

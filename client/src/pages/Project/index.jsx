import { Link, useParams } from "react-router-dom";
import { Plus, ArrowLeft, FolderKanban } from "lucide-react";
import ROUTES from "@/constants/routes";
import { useProjects } from "@/hooks/project/useProject";
import ProjectList from "./components/ProjectList";

export default function ProjectPage() {
    const { workspaceId } = useParams();
    const { data, isLoading, isError, refetch } = useProjects(workspaceId);
    const projects = data?.docs ?? [];
    const createPath = (ROUTES.project?.create?.(workspaceId) ?? ROUTES.CREATE_PROJECT.replace(":workspaceId", workspaceId));
    const stats = [["Projects shown", projects.length], ["Active", projects.filter(p => !p.archived && p.status === "ACTIVE").length], ["Completed", projects.filter(p => p.status === "COMPLETED").length], ["High priority", projects.filter(p => !p.archived && !["COMPLETED", "ARCHIVED"].includes(p.status) && ["HIGH", "CRITICAL"].includes(p.priority)).length]];
    return (
        <main className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
            <Link to={`/workspaces/${workspaceId}`} className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-zinc-100"><ArrowLeft size={16}/> Workspace</Link>
            <header className="flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div><div className="mb-3 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-zinc-400"><FolderKanban size={16}/> Workspace / Projects</div><h1 className="text-3xl font-semibold tracking-tight">Projects</h1><p className="mt-2 text-sm text-zinc-400">Plan work, track deadlines and manage your team's projects.</p></div>
                <Link to={createPath} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-zinc-100 px-4 py-2.5 text-sm font-medium text-zinc-900 hover:bg-zinc-200"><Plus size={18}/> Create project</Link>
            </header>
            {!isLoading && !isError && <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{stats.map(([label,value]) => <div key={label} className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4"><p className="text-sm text-zinc-400">{label}</p><p className="mt-2 text-3xl font-semibold tabular-nums">{value}</p></div>)}</div>}
            {isError ? <div role="alert" className="rounded-xl border border-zinc-800 p-6 text-center"><p>Unable to load projects.</p><button onClick={() => refetch()} className="mt-3 rounded-lg border border-zinc-700 px-4 py-2 text-sm hover:bg-zinc-800">Try again</button></div> : <ProjectList projects={projects} isLoading={isLoading} createPath={createPath}/>}
        </main>
    );
}

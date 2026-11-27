import { Link } from "react-router-dom";

export default function WorkspaceCard({ workspace }) {
    return <Link to={`/workspaces/${workspace._id}`} className="group flex h-full flex-col overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/40 transition-colors hover:border-zinc-600 hover:bg-zinc-900 focus-visible:outline focus-visible:outline-zinc-400">
        <div className="h-1 bg-zinc-700" style={{ backgroundColor: workspace.color }} />
        <div className="flex flex-1 flex-col gap-4 p-5">
            <div className="flex items-start gap-3"><div aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-zinc-800 text-lg font-semibold text-zinc-100"><span className="h-4 w-4 rounded" style={{backgroundColor: workspace.color}} />{workspace.name?.slice(0,1).toUpperCase()}</div><div className="min-w-0 flex-1"><h3 className="truncate font-semibold text-zinc-100">{workspace.name}</h3><p className="truncate text-sm text-zinc-400">/{workspace.slug}</p></div></div>
            <p className="line-clamp-2 min-h-10 break-words text-sm text-zinc-400">{workspace.description || "No description provided."}</p>
            <div className="mt-auto flex items-center justify-between gap-2 border-t border-zinc-800 pt-4"><span className="rounded-full border border-zinc-700 px-2.5 py-1 text-xs capitalize text-zinc-300">{workspace.visibility?.toLowerCase() || "Not specified"}</span><span className="text-sm text-zinc-400 group-hover:text-zinc-100">View details →</span></div>
        </div>
    </Link>;
}

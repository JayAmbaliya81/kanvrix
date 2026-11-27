import { useState } from "react";
import { Link } from "react-router-dom";
import PageLoader from "@/components/ui/PageLoader";
import WorkspaceCard from "./WorkspaceCard";

export default function WorkspaceList({ workspaces = [], isLoading, createUrl }) {
    const [search, setSearch] = useState("");
    const [visibility, setVisibility] = useState("ALL");
    if (isLoading) return <PageLoader />;
    const query = search.trim().toLowerCase();
    const filtered = workspaces.filter(w => (visibility === "ALL" || w.visibility === visibility) && [w.name, w.slug, w.description].some(v => String(v ?? "").toLowerCase().includes(query)));
    return <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-semibold">All workspaces <span className="ml-2 text-sm font-normal text-zinc-500">{filtered.length}</span></h2>
            <div className="flex flex-col gap-2 sm:flex-row">
                <input aria-label="Search workspaces" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search workspaces..." className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-zinc-500" />
                <select aria-label="Filter visibility" value={visibility} onChange={e => setVisibility(e.target.value)} className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm"><option value="ALL">All visibility</option><option value="PRIVATE">Private</option><option value="PUBLIC">Public</option></select>
            </div>
        </div>
        {filtered.length ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{filtered.map(workspace => <WorkspaceCard key={workspace._id} workspace={workspace} />)}</div> : <div className="rounded-xl border border-dashed border-zinc-700 p-10 text-center"><h3 className="font-semibold">{workspaces.length ? "No matching workspaces" : "No workspaces yet"}</h3><p className="mt-2 text-sm text-zinc-400">{workspaces.length ? "Try another search or filter." : "Create your first workspace to organize projects."}</p>{workspaces.length ? <button onClick={() => { setSearch(""); setVisibility("ALL"); }} className="mt-4 text-sm underline">Clear filters</button> : createUrl && <Link to={createUrl} className="mt-4 inline-block rounded-lg bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-900">Create workspace</Link>}</div>}
    </section>;
}

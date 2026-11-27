import { useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import PageLoader from "@/components/ui/PageLoader";
import ProjectCard from "./ProjectCard";

export default function ProjectList({ projects = [], isLoading, createPath }) {
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [priority, setPriority] = useState("");
    const [sort, setSort] = useState("default");
    if (isLoading) return <PageLoader />;
    const filtered = projects.filter(p => [p.title, p.slug, p.description].some(v => String(v ?? "").toLowerCase().includes(search.trim().toLowerCase())) && (!status || (p.archived ? "ARCHIVED" : p.status) === status) && (!priority || p.priority === priority));
    const date = p => p.deadline && Number.isFinite(Date.parse(p.deadline)) ? Date.parse(p.deadline) : Infinity;
    if (sort === "deadline") filtered.sort((a, b) => date(a) - date(b));
    if (sort === "title") filtered.sort((a, b) => (a.title ?? "").localeCompare(b.title ?? ""));
    const control = "min-w-0 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-200 focus:outline-none focus:ring-1 focus:ring-zinc-500";
    
    return <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-semibold">All projects</h2><span className="text-sm text-zinc-400" aria-live="polite">{filtered.length} of {projects.length} shown</span></div>
        <div className="grid gap-3 rounded-xl border border-zinc-800 p-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="relative"><Search size={16} className="absolute left-3 top-3 text-zinc-500" /><input aria-label="Search projects" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search projects..." className={`${control} w-full pl-9`} /></div>
            <select aria-label="Filter by status" value={status} onChange={e => setStatus(e.target.value)} className={control}><option value="">All statuses</option>{["PLANNING", "ACTIVE", "ON_HOLD", "COMPLETED", "ARCHIVED"].map(v => <option key={v} value={v}>{v.replaceAll("_", " ")}</option>)}</select>
            <select aria-label="Filter by priority" value={priority} onChange={e => setPriority(e.target.value)} className={control}><option value="">All priorities</option>{["LOW", "MEDIUM", "HIGH", "CRITICAL"].map(v => <option key={v}>{v}</option>)}</select>
            <select aria-label="Sort projects" value={sort} onChange={e => setSort(e.target.value)} className={control}><option value="default">Default order</option><option value="deadline">Deadline first</option><option value="title">Title A–Z</option></select>
        </div>
        {filtered.length ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{filtered.map(project => <ProjectCard key={project._id} project={project} />)}</div> : <div className="rounded-xl border border-dashed border-zinc-700 p-10 text-center"><h3 className="font-semibold">{projects.length ? "No matching projects" : "No projects yet"}</h3><p className="mt-2 text-sm text-zinc-400">{projects.length ? "Try a different search or reset your filters." : "Create a project to start organizing your work."}</p>{projects.length ? <button className="mt-4 text-sm underline" onClick={() => { setSearch(""); setStatus(""); setPriority(""); setSort("default"); }}>Reset filters</button> : createPath && <Link className="mt-4 inline-block text-sm underline" to={createPath}>Create project</Link>}</div>}
    </section>;
}

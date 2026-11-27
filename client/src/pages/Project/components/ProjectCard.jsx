import { Link } from "react-router-dom";
import { ArrowUpRight, CalendarDays, Users, FolderKanban } from "lucide-react";
import ROUTES from "@/constants/routes";

export default function ProjectCard({ project }) {
    const deadline = project.deadline ? new Date(project.deadline) : null;
    const valid = deadline && !Number.isNaN(deadline.getTime());
    const today = new Date(); today.setHours(0,0,0,0);
    const overdue = valid && deadline < today && !project.archived && !["COMPLETED","ARCHIVED"].includes(project.status);
    const badge = "rounded-full border border-zinc-700 bg-zinc-800/60 px-2.5 py-1 text-xs text-zinc-300";
    return <Link to={(ROUTES.project?.details?.(project._id) ?? ROUTES.PROJECT_DETAILS.replace(":projectId", project._id))} className="group flex h-full flex-col gap-4 rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 transition-colors hover:border-zinc-600 hover:bg-zinc-900 focus-visible:outline focus-visible:outline-zinc-400">
        <div className="flex items-start gap-3"><div className="rounded-xl border border-zinc-700 bg-zinc-800 p-3 text-zinc-300"><FolderKanban size={20}/></div><div className="min-w-0 flex-1"><h3 className="break-words font-semibold text-zinc-100">{project.title}</h3><p className="truncate text-xs text-zinc-500">{project.slug}</p></div><ArrowUpRight size={18} className="shrink-0 text-zinc-500 group-hover:text-zinc-100"/></div>
        <div className="flex flex-wrap gap-2"><span className={badge}>{project.archived ? "Archived" : project.status?.replaceAll("_"," ") || "Unknown status"}</span><span className={badge}>{project.priority || "Unknown"} priority</span><span className={badge}>{project.visibility || "Unknown"}</span></div>
        <p className="line-clamp-2 min-h-10 break-words text-sm text-zinc-400">{project.description || "No description provided."}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 pt-4 text-xs text-zinc-400"><span className="inline-flex items-center gap-2"><CalendarDays size={15}/>{valid ? deadline.toLocaleDateString() : "No deadline"}{overdue && <strong className="text-zinc-100">Overdue</strong>}</span><span className="inline-flex items-center gap-2"><Users size={15}/>{Array.isArray(project.teamMembers) ? project.teamMembers.length : "—"} members</span></div>
    </Link>;
}

import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ListTodo, Tags } from "lucide-react";

import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import PageLoader from "@/components/ui/PageLoader";

import ROUTES from "@/constants/routes";
import QUERY_KEYS from "@/api/queryKeys";

import { useProject, useArchiveProject } from "@/hooks/project/useProject";

export default function ProjectDetailsPage() {
    const [confirmArchive, setConfirmArchive] = useState(false);
    const archiveMutation = useArchiveProject();

    const queryClient = useQueryClient();

    const navigate = useNavigate();
    const { projectId } = useParams();

    const {
        data, // data means project
        isLoading,
        isError,
        refetch,
    } = useProject(projectId);

    if (isLoading) {
        return <PageLoader />;
    }

    if (isError) return <div className="p-6 text-center"><p>Unable to load project.</p><Button onClick={() => refetch()}>Retry</Button></div>;
    const workspaceId = data.workspaceId?._id ?? data.workspaceId;
    if (!data) {
        return (
            <EmptyState
                title="Project not found"
                description="The requested project does not exist."
            />
        );
    }
    const handleArchive = () => {
    archiveMutation.mutate(projectId, {
        onSuccess: async (response) => {
            toast.success(response.message);

            await queryClient.invalidateQueries({
                queryKey: QUERY_KEYS.project.list(workspaceId),
            });

            navigate(
                ROUTES.project.list(workspaceId),
                { replace: true }
            );
        },

        onError: (error) => {
            toast.error(error.message);
        },
    });
};

    const formatDate = value => value && Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleDateString() : "Not set";
    const archived = data.archived || data.status === "ARCHIVED";
    const items = [["Status", archived ? "ARCHIVED" : data.status], ["Priority", data.priority], ["Visibility", data.visibility], ["Team members", Array.isArray(data.teamMembers) ? data.teamMembers.length : "Not available"], ["Start date", formatDate(data.startDate)], ["Deadline", formatDate(data.deadline)]];
    const linkStyle = "inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-700 px-4 py-2.5 text-sm font-medium text-zinc-200 hover:bg-zinc-800";
    return <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
        <Link
            to={ROUTES.project.list(workspaceId)}
            className="text-sm text-zinc-400 hover:text-zinc-100"
        >
            ← All projects
        </Link>
        <header className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div className="min-w-0"><p className="mb-2 text-xs uppercase tracking-wider text-zinc-500">Project overview</p><h1 className="break-words text-3xl font-semibold tracking-tight">{data.title}</h1><p className="mt-2 break-all text-sm text-zinc-400">{data.slug}</p></div><Link to={(ROUTES.project?.edit?.(projectId) ?? ROUTES.EDIT_PROJECT.replace(":projectId", projectId))} className={linkStyle}>Edit project</Link></div>
            <div className="mt-5 flex flex-wrap gap-2"><Link to={ROUTES.task.list(projectId)} className={linkStyle}><ListTodo size={16} /> View tasks</Link>{data.archived === false && <Link to={ROUTES.label.list(data._id)} className={linkStyle}><Tags size={16} /> Manage labels</Link>}</div>
        </header>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{items.map(([label, value]) => <div key={label} className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5"><p className="text-xs uppercase tracking-wide text-zinc-500">{label}</p><p className="mt-2 break-words text-lg font-medium">{String(value ?? "Not set").replaceAll("_", " ")}</p></div>)}</div>
        <section className="rounded-xl border border-zinc-800 p-6"><h2 className="text-lg font-semibold">About this project</h2><p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-zinc-300">{data.description || "No description provided."}</p></section>
        {!archived && <section className="rounded-xl border border-zinc-800 p-6"><div className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="font-semibold">Archive project</h2><p className="mt-1 text-sm text-zinc-400">Archive this project when it is no longer needed for active work.</p></div>{!confirmArchive && <Button variant="secondary" onClick={() => setConfirmArchive(true)}>Archive project</Button>}</div>{confirmArchive && <div role="alert" className="mt-4 rounded-lg border border-zinc-700 bg-zinc-900 p-4"><p className="text-sm">Are you sure you want to archive {data.title}?</p><div className="mt-4 flex flex-wrap gap-3"><Button variant="secondary" disabled={archiveMutation.isPending} onClick={() => setConfirmArchive(false)}>Cancel</Button><Button variant="secondary" loading={archiveMutation.isPending} onClick={handleArchive}>Confirm archive</Button></div></div>}</section>}
    </main>;
}

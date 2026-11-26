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
    const archiveMutation = useArchiveProject();

    const queryClient = useQueryClient();

    const navigate = useNavigate();
    const { projectId } = useParams();

    const {
        data, // data means project
        isLoading,
    } = useProject(projectId);

    if (isLoading) {
        return <PageLoader />;
    }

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
                    queryKey: QUERY_KEYS.project.list(
                        data.workspaceId,
                    ),
                });

                navigate(
                    ROUTES.project.list(
                        data.workspaceId,
                    ),
                );
            },

            onError: (error) => {
                toast.error(error.message);
            },
        });
    };

    return (
        <div className="mx-auto max-w-4xl space-y-6 p-6">
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-3xl font-semibold">
                        {data.title}
                    </h1>

                    <p className="text-zinc-400">
                        {data.slug}
                    </p>
                </div>

                <Link
                    to={ROUTES.project.edit(projectId)}
                >
                    <Button>
                        Edit
                    </Button>
                </Link>
            </div>

            <div className="rounded-xl border border-zinc-800 p-6 space-y-4">
                <div>
                    <p className="text-xs uppercase text-zinc-500">
                        Description
                    </p>
                    <p>{data.description || "-"}</p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <div>
                        <p className="text-xs uppercase text-zinc-500">
                            Status
                        </p>
                        <p>{data.status}</p>
                    </div>

                    <div>
                        <p className="text-xs uppercase text-zinc-500">
                            Priority
                        </p>
                        <p>{data.priority}</p>
                    </div>

                    <div>
                        <p className="text-xs uppercase text-zinc-500">
                            Visibility
                        </p>
                        <p>{data.visibility}</p>
                    </div>

                    <div>
                        <p className="text-xs uppercase text-zinc-500">
                            Team Members
                        </p>
                        <p>{data.teamMembers?.length ?? 0}</p>
                    </div>
                    <div>
                        <Button
                            variant="destructive"
                            onClick={handleArchive}
                            loading={archiveMutation.isPending}
                        >
                            Archive
                        </Button>
                    </div>
                    <Link
                        to={ROUTES.task.list(projectId)}
                        className="
                        inline-flex items-center gap-2
                        rounded-lg border border-zinc-800
                        px-4 py-2 text-sm font-medium
                        text-zinc-300 hover:bg-zinc-800
                        "
                    >
                        <ListTodo className="size-4" />

                        View tasks
                    </Link>
                    {/* data means project */}
                    {data.archived === false && (
                        <Link
                            to={ROUTES.label.list(data._id)}
                            className="
            inline-flex h-10 items-center
            gap-2 rounded-lg border
            border-zinc-800 px-4
            text-sm font-medium text-zinc-300
            transition-colors hover:bg-zinc-800
        "
                        >
                            <Tags className="size-4" />

                            Manage labels
                        </Link>
                    )}
                </div>

            </div>
        </div>
    );
}
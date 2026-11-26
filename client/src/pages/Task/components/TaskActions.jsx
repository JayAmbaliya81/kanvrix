import { useState } from "react";

import {
    Link,
    useNavigate,
} from "react-router-dom";

import { useQueryClient } from "@tanstack/react-query";

import {
    Pencil,
    Archive,
} from "lucide-react";

import { toast } from "sonner";

import ROUTES from "@/constants/routes";
import QUERY_KEYS from "@/api/queryKeys";

import {
    useArchiveTask,
} from "@/hooks/task/useTask";

import ArchiveTaskDialog from "./ArchiveTaskDialog";

export default function TaskActions({
    task,
    projectId,
    canManage = false,
    disabled = false,
    onArchived,
}) {
    const [showArchiveDialog, setShowArchiveDialog] =
        useState(false);

    const [isArchived, setIsArchived] = useState(false);

    const navigate = useNavigate();

    const queryClient = useQueryClient();

    const mutation = useArchiveTask();

    const isDisabled =
        disabled ||
        mutation.isPending ||
        isArchived ||
        !projectId;

    const handleArchive = async () => {
        if (!canManage || isDisabled) return;

        try {
            const response = await mutation.mutateAsync(
                task._id,
            );

            setIsArchived(true);
            setShowArchiveDialog(false);

            toast.success(
                response?.message ||
                "Task archived successfully",
            );

            onArchived?.();

            await queryClient.invalidateQueries({
                queryKey: QUERY_KEYS.task.lists(projectId),
            });

            await queryClient.invalidateQueries({
                queryKey:
                    QUERY_KEYS.comment.lists(task._id),
            });

            await queryClient.invalidateQueries({
                queryKey: [
                    "comment",
                    task._id,
                    "task-context",
                ],
            });
            
            await queryClient.invalidateQueries({
                queryKey:
                    QUERY_KEYS.attachment.lists(
                        task._id,
                    ),
            });

            navigate(
                ROUTES.task.list(projectId),
                { replace: true },
            );

            queryClient.removeQueries({
                queryKey: QUERY_KEYS.task.detail(task._id),
                exact: true,
                type: "inactive",
            });
        } catch (error) {
            toast.error(
                error?.response?.data?.message ||
                error?.message ||
                "Unable to archive task",
            );
        }
    };

    if (!canManage || !task?._id) {
        return null;
    }

    return (
        <>
            <div className="flex flex-wrap items-center gap-2">
                {isDisabled ? (
                    <span
                        aria-disabled="true"
                        className="
                            inline-flex h-9 items-center gap-2
                            rounded-lg border border-zinc-800
                            px-3 text-sm text-zinc-600
                        "
                    >
                        <Pencil className="size-4" />

                        Edit
                    </span>
                ) : (
                    <Link
                        to={ROUTES.task.edit(task._id)}
                        className="
                            inline-flex h-9 items-center gap-2
                            rounded-lg border border-zinc-800
                            px-3 text-sm font-medium
                            text-zinc-300 hover:bg-zinc-800
                        "
                    >
                        <Pencil className="size-4" />

                        Edit
                    </Link>
                )}

                <button
                    type="button"
                    disabled={isDisabled}
                    onClick={() => setShowArchiveDialog(true)}
                    className="
                        inline-flex h-9 items-center gap-2
                        rounded-lg border border-red-500/20
                        px-3 text-sm font-medium text-red-400
                        hover:bg-red-500/10
                        disabled:cursor-not-allowed
                        disabled:opacity-50
                    "
                >
                    <Archive className="size-4" />

                    Archive
                </button>
            </div>

            <ArchiveTaskDialog
                open={showArchiveDialog}
                taskTitle={task.title}
                isArchiving={mutation.isPending}
                onClose={() => {
                    if (!mutation.isPending) {
                        setShowArchiveDialog(false);
                    }
                }}
                onConfirm={handleArchive}
            />
        </>
    );
}
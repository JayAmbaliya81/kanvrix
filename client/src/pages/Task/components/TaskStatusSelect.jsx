import { useQueryClient } from "@tanstack/react-query";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";

import QUERY_KEYS from "@/api/queryKeys";

import {
    TASK_STATUS_OPTIONS,
} from "@/constants/task";

import {
    useChangeTaskStatus,
} from "@/hooks/task/useTask";

import {
    changeTaskStatusSchema,
} from "@/validation/task/task.schema";

export default function TaskStatusSelect({
    taskId,
    projectId,
    status,
    disabled = false,
}) {
    const queryClient = useQueryClient();

    const mutation = useChangeTaskStatus();

    const isDisabled =
        disabled ||
        mutation.isPending ||
        !taskId ||
        !projectId;

    const handleChange = async (event) => {
        const nextStatus = event.target.value;

        if (isDisabled || nextStatus === status) {
            return;
        }

        const result = changeTaskStatusSchema.safeParse({
            status: nextStatus,
        });

        if (!result.success) {
            toast.error("Invalid task status");
            return;
        }

        try {
            const response = await mutation.mutateAsync({
                taskId,
                status: result.data.status,
            });

            toast.success(
                response?.message ||
                "Task status updated successfully",
            );

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: QUERY_KEYS.task.detail(taskId),
                }),

                queryClient.invalidateQueries({
                    queryKey: QUERY_KEYS.task.lists(projectId),
                }),
            ]);
        } catch (error) {
            toast.error(
                error?.response?.data?.message ||
                error?.message ||
                "Unable to update task status",
            );
        }
    };

    const isKnownStatus = TASK_STATUS_OPTIONS.some(
        (option) => option.value === status,
    );

    return (
        <div className="flex items-center gap-2">
            <select
                aria-label="Change task status"
                aria-busy={mutation.isPending}
                value={status ?? ""}
                onChange={handleChange}
                disabled={isDisabled}
                className="
                    h-9 rounded-lg border border-zinc-800
                    bg-zinc-900 px-3 text-sm text-zinc-200
                    outline-none focus:border-zinc-600
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                "
            >
                {!isKnownStatus && (
                    <option value={status ?? ""} disabled>
                        Unknown status
                    </option>
                )}

                {TASK_STATUS_OPTIONS.map((option) => (
                    <option
                        key={option.value}
                        value={option.value}
                    >
                        {option.label}
                    </option>
                ))}
            </select>

            {mutation.isPending && (
                <LoaderCircle
                    className="size-4 animate-spin text-zinc-500"
                />
            )}
        </div>
    );
}
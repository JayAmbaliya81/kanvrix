import {
    useState,
    useRef,
} from "react";

import { useQueryClient } from "@tanstack/react-query";

import {
    Info,
    LoaderCircle,
} from "lucide-react";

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

import TaskColumn from "./TaskColumn";

export default function TaskBoard({
    projectId,
    filters,
    canManage = false,
    labelLookup
}) {
    const [draggingTask, setDraggingTask] =
        useState(null);

    const [dropTarget, setDropTarget] =
        useState(null);

    const [isUpdating, setIsUpdating] =
        useState(false);

    const draggedTaskRef = useRef(null);

    const mutationLockRef = useRef(false);

    const queryClient = useQueryClient();

    const mutation = useChangeTaskStatus();

    const isBusy = isUpdating || mutation.isPending;

    const visibleStatuses = TASK_STATUS_OPTIONS.filter(
        (option) =>
            !filters.status ||
            option.value === filters.status,
    );

    const clearDragState = () => {
        draggedTaskRef.current = null;

        setDraggingTask(null);
        setDropTarget(null);
    };

    const handleStatusChange = async (
        task,
        nextStatus,
    ) => {
        if (
            !canManage ||
            mutationLockRef.current ||
            !task?._id ||
            task.status === nextStatus
        ) {
            return;
        }

        const result = changeTaskStatusSchema.safeParse({
            status: nextStatus,
        });

        if (!result.success) {
            toast.error("Invalid task status");
            return;
        }

        mutationLockRef.current = true;

        setIsUpdating(true);

        clearDragState();

        try {
            const response = await mutation.mutateAsync({
                taskId: task._id,
                status: result.data.status,
            });

            toast.success(
                response?.message ||
                "Task status updated successfully",
            );

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: QUERY_KEYS.task.lists(projectId),
                }),

                queryClient.invalidateQueries({
                    queryKey: QUERY_KEYS.task.detail(task._id),
                }),
            ]);
        } catch (error) {
            toast.error(
                error?.response?.data?.message ||
                error?.message ||
                "Unable to move task",
            );

            await queryClient.invalidateQueries({
                queryKey: QUERY_KEYS.task.lists(projectId),
            });
        } finally {
            mutationLockRef.current = false;

            setIsUpdating(false);
        }
    };

    const handleDragStart = (event, task) => {
        if (
            !canManage ||
            isBusy ||
            mutationLockRef.current
        ) {
            event.preventDefault();
            return;
        }

        draggedTaskRef.current = task;

        setDraggingTask(task);

        setDropTarget(null);

        event.dataTransfer.effectAllowed = "move";

        event.dataTransfer.setData(
            "text/plain",
            task._id,
        );
    };

    const handleDragOver = (status) => {
        const task = draggedTaskRef.current;

        if (
            !canManage ||
            isBusy ||
            !task ||
            task.status === status
        ) {
            return;
        }

        setDropTarget(status);
    };

    const handleDragLeave = (status) => {
        setDropTarget((previous) =>
            previous === status
                ? null
                : previous,
        );
    };

    const handleDrop = (event, nextStatus) => {
        event.preventDefault();

        const task = draggedTaskRef.current;

        const transferredTaskId =
            event.dataTransfer.getData("text/plain");

        clearDragState();

        if (
            !task ||
            transferredTaskId !== task._id ||
            !canManage ||
            mutationLockRef.current ||
            task.status === nextStatus
        ) {
            return;
        }

        handleStatusChange(task, nextStatus);
    };

    return (
        <div
            className="space-y-3"
            aria-busy={isBusy}
        >
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-zinc-500">
                    <Info className="size-3.5 shrink-0" />

                    {canManage
                        ? "Drag tasks between columns or use the status dropdown."
                        : "Only the project manager can move tasks."}
                </div>

                {isBusy && (
                    <div
                        role="status"
                        className="flex items-center gap-2 text-xs text-zinc-400"
                    >
                        <LoaderCircle className="size-3.5 animate-spin" />

                        Updating task...
                    </div>
                )}
            </div>

            <div className="overflow-x-auto pb-4">
                <div className="flex min-w-max items-stretch gap-4">
                    {visibleStatuses.map((option) => (
                        <TaskColumn
                            key={option.value}
                            projectId={projectId}
                            status={option.value}
                            filters={filters}
                            canManage={canManage}
                            disabled={isBusy}
                            draggingTask={draggingTask}
                            isDropTarget={
                                dropTarget === option.value
                            }
                            onDragStart={handleDragStart}
                            onDragEnd={clearDragState}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                            onStatusChange={handleStatusChange}
                            labelLookup={labelLookup}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
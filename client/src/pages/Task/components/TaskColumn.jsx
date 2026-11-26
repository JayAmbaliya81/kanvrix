import { useRef } from "react";

import {
    AlertCircle,
    LoaderCircle,
    ChevronDown,
} from "lucide-react";

import { clsx } from "clsx";

import {
    useBoardTasks,
} from "@/hooks/task/useBoardTasks";

import TaskCard from "./TaskCard";
import TaskStatusBadge from "./TaskStatusBadge";

export default function TaskColumn({
    projectId,
    status,
    filters,
    canManage = false,
    disabled = false,
    draggingTask,
    isDropTarget = false,
    onDragStart,
    onDragEnd,
    onDragOver,
    onDragLeave,
    onDrop,
    onStatusChange,
    labelLookup
}) {
    const dragDepth = useRef(0);

    const {
        data,
        isPending,
        isError,
        error,
        isFetching,
        isFetchingNextPage,
        hasNextPage,
        fetchNextPage,
        refetch,
    } = useBoardTasks(
        projectId,
        status,
        filters,
    );

    const allTasks =
        data?.pages.flatMap((page) => page.docs ?? []) ?? [];

    const tasks = Array.from(
        new Map(
            allTasks.map((task) => [task._id, task]),
        ).values(),
    );

    const totalDocs =
        data?.pages[0]?.totalDocs ?? 0;

    const canDrop = Boolean(
        canManage &&
        !disabled &&
        draggingTask &&
        draggingTask.status !== status
    );

    const handleDragEnter = (event) => {
        if (!canDrop) return;

        event.preventDefault();

        dragDepth.current += 1;

        onDragOver(status);
    };

    const handleDragOver = (event) => {
        if (!canDrop) return;

        event.preventDefault();

        event.dataTransfer.dropEffect = "move";

        onDragOver(status);
    };

    const handleDragLeave = () => {
        dragDepth.current = Math.max(
            dragDepth.current - 1,
            0,
        );

        if (dragDepth.current === 0) {
            onDragLeave(status);
        }
    };

    const handleDrop = (event) => {
        dragDepth.current = 0;

        if (!canDrop) return;

        event.preventDefault();

        onDrop(event, status);
    };

    return (
        <section
            aria-label={`${status} tasks`}
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={clsx(
                "flex min-h-96 w-72 shrink-0",
                "flex-col rounded-xl border",
                "bg-zinc-900/30 transition-colors",
                isDropTarget && canDrop
                    ? "border-zinc-500 bg-zinc-800/40"
                    : "border-zinc-800",
            )}
        >
            <header className="flex items-center justify-between gap-2 border-b border-zinc-800 p-3">
                <div className="flex items-center gap-2">
                    <TaskStatusBadge status={status} />

                    {!isPending && (
                        <span className="text-xs text-zinc-500">
                            {totalDocs}
                        </span>
                    )}
                </div>

                {isFetching && (
                    <LoaderCircle className="size-3.5 animate-spin text-zinc-500" />
                )}
            </header>

            <div className="flex flex-1 flex-col gap-3 p-3">
                {isPending ? (
                    <div className="flex min-h-32 items-center justify-center">
                        <LoaderCircle className="size-5 animate-spin text-zinc-500" />
                    </div>
                ) : isError && !data ? (
                    <div className="space-y-3 rounded-lg border border-zinc-800 p-4 text-center">
                        <AlertCircle className="mx-auto size-5 text-zinc-500" />

                        <p className="text-sm text-zinc-400">
                            Unable to load tasks
                        </p>

                        <p className="break-words text-xs text-zinc-500">
                            {error?.response?.data?.message ||
                                error?.message ||
                                "Something went wrong."}
                        </p>

                        <button
                            type="button"
                            onClick={() => refetch()}
                            className="text-xs text-zinc-300 hover:text-white"
                        >
                            Try again
                        </button>
                    </div>
                ) : (
                    <>
                        {tasks.map((task) => (
                            <TaskCard
                                key={task._id}
                                task={task}
                                canManage={canManage}
                                disabled={disabled}
                                isDragging={
                                    draggingTask?._id === task._id
                                }
                                onDragStart={onDragStart}
                                onDragEnd={onDragEnd}
                                onStatusChange={onStatusChange}
                                labelLookup={labelLookup}
                            />
                        ))}

                        {!tasks.length && (
                            <div className="rounded-lg border border-dashed border-zinc-800 px-3 py-10 text-center">
                                <p className="text-xs text-zinc-500">
                                    No tasks
                                </p>
                            </div>
                        )}

                        {isError && data && (
                            <div className="space-y-2 text-center">
                                <p className="text-xs text-red-400">
                                    Unable to refresh this column.
                                </p>

                                <button
                                    type="button"
                                    onClick={() => refetch()}
                                    className="text-xs text-zinc-400 hover:text-zinc-100"
                                >
                                    Retry
                                </button>
                            </div>
                        )}

                        {hasNextPage && (
                            <button
                                type="button"
                                disabled={isFetching || disabled}
                                onClick={() => fetchNextPage()}
                                className="
                                    flex w-full items-center
                                    justify-center gap-2
                                    rounded-lg border
                                    border-zinc-800 py-2.5
                                    text-xs text-zinc-400
                                    hover:bg-zinc-800
                                    disabled:opacity-50
                                "
                            >
                                {isFetchingNextPage ? (
                                    <LoaderCircle className="size-3.5 animate-spin" />
                                ) : (
                                    <ChevronDown className="size-3.5" />
                                )}

                                {isFetchingNextPage
                                    ? "Loading..."
                                    : "Load more"}
                            </button>
                        )}

                        {tasks.length > 0 && (
                            <p className="text-center text-xs text-zinc-600">
                                {tasks.length} of {totalDocs} loaded
                            </p>
                        )}
                    </>
                )}

                {canDrop && (
                    <div
                        className={clsx(
                            "flex min-h-16 flex-1",
                            "items-center justify-center",
                            "rounded-lg border border-dashed",
                            "text-xs transition-colors",
                            isDropTarget
                                ? "border-zinc-500 text-zinc-300"
                                : "border-zinc-800 text-zinc-600",
                        )}
                    >
                        Drop task here
                    </div>
                )}
            </div>
        </section>
    );
}
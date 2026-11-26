import { useEffect, useState } from "react";

import {
    Link,
    useParams,
} from "react-router-dom";

import { useQueryClient } from "@tanstack/react-query";

import QUERY_KEYS from "@/api/queryKeys";

import TaskActions from "./components/TaskActions";
import TaskLabelSection from "./components/TaskLabelSection";
import TaskComments from "./components/Comments/TaskComments";
import TaskAttachments from "./components/Attachments/TaskAttachments";

import {
    ArrowLeft,
    AlertCircle,
    ShieldAlert,
    FileQuestion,
    LoaderCircle,
    RefreshCw,
} from "lucide-react";

import ROUTES from "@/constants/routes";

import { useCurrentUser } from "@/hooks/auth/useAuth";
import { useProject } from "@/hooks/project/useProject";
import { useTask } from "@/hooks/task/useTask";

import TaskStatusBadge from "./components/TaskStatusBadge";
import TaskPriorityBadge from "./components/TaskPriorityBadge";
import TaskStatusSelect from "./components/TaskStatusSelect";
import TaskInformation from "./components/TaskInformation";

function TaskError({ error, onRetry }) {
    const status = error?.response?.status;

    const isForbidden = status === 403;

    const isNotFound = status === 404;

    const Icon = isForbidden
        ? ShieldAlert
        : isNotFound
            ? FileQuestion
            : AlertCircle;

    const title = isForbidden
        ? "Access denied"
        : isNotFound
            ? "Task not found"
            : "Unable to load task";

    const description = isForbidden
        ? "Only the project manager can view individual task details."
        : isNotFound
            ? "This task does not exist or has been archived."
            : error?.response?.data?.message ||
            error?.message ||
            "Something went wrong while loading the task.";

    return (
        <div className="flex min-h-80 flex-col items-center justify-center gap-3 p-6 text-center">
            <Icon className="size-10 text-zinc-500" />

            <h1 className="text-lg font-medium text-zinc-100">
                {title}
            </h1>

            <p className="max-w-md text-sm text-zinc-500">
                {description}
            </p>

            {!isForbidden && !isNotFound && (
                <button
                    type="button"
                    onClick={onRetry}
                    className="mt-2 rounded-lg border border-zinc-800 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
                >
                    Try again
                </button>
            )}

            <Link
                to="/dashboard"
                className="mt-2 text-sm text-zinc-400 hover:text-zinc-100"
            >
                Back to dashboard
            </Link>
        </div>
    );
}

export default function TaskDetailsPage() {
    const { taskId } = useParams();
    const queryClient = useQueryClient();

    const [archivedTaskId, setArchivedTaskId] = useState(null);

    const isArchived = archivedTaskId === taskId;

    useEffect(() => {
        if (!isArchived) return;

        return () => {
            queryClient.removeQueries({
                queryKey: QUERY_KEYS.task.detail(taskId),
                exact: true,
            });
        };
    }, [isArchived, taskId, queryClient]);
    const {
        data: task,
        isPending,
        isFetching,
        isError,
        error,
        refetch,
    } = useTask(taskId);

    const {
        data: authData,
        isSuccess: isAuthSuccess,
        isError: isAuthError,
    } = useCurrentUser();

    const projectId =
        typeof task?.projectId === "object"
            ? task.projectId?._id
            : task?.projectId;

    const {
        data: project,
        isSuccess: isProjectSuccess,
        isError: isProjectError,
    } = useProject(projectId);

    const currentUser = authData?.user;

    const managerId =
        typeof project?.managerId === "object"
            ? project.managerId?._id
            : project?.managerId;

    const canManage = Boolean(
        isAuthSuccess &&
        isProjectSuccess &&
        currentUser?._id &&
        managerId &&
        String(currentUser._id) === String(managerId)
    );
    if (isArchived) {
        return (
            <div className="flex min-h-80 items-center justify-center gap-3">
                <LoaderCircle className="size-5 animate-spin text-zinc-500" />

                <p className="text-sm text-zinc-400">
                    Returning to tasks...
                </p>
            </div>
        );
    }
    if (isPending) {
        return (
            <div className="flex min-h-80 items-center justify-center">
                <LoaderCircle className="size-6 animate-spin text-zinc-500" />
            </div>
        );
    }

    if (isError || !task) {
        return (
            <TaskError
                error={error}
                onRetry={() => refetch()}
            />
        );
    }

    return (
        <div className="space-y-6 p-4 md:p-6">
            {/* Navigation */}

            <div className="flex items-center justify-between gap-3">
                <Link
                    to={
                        projectId
                            ? ROUTES.task.list(projectId)
                            : "/dashboard"
                    }
                    className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-200"
                >
                    <ArrowLeft className="size-4" />

                    Back to tasks
                </Link>

                <button
                    type="button"
                    aria-label="Refresh task"
                    disabled={isFetching}
                    onClick={() => refetch()}
                    className="
                        flex size-9 items-center justify-center
                        rounded-lg border border-zinc-800
                        text-zinc-400 hover:bg-zinc-800
                        disabled:opacity-50
                    "
                >
                    <RefreshCw
                        className={`size-4 ${isFetching ? "animate-spin" : ""
                            }`}
                    />
                </button>
            </div>

            {/* Task header */}

            <header className="space-y-4 border-b border-zinc-800 pb-6">
                {project && (
                    <Link
                        to={ROUTES.project.details(projectId)}
                        className="text-sm text-zinc-500 hover:text-zinc-200"
                    >
                        {project.title}
                    </Link>
                )}

                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1 space-y-3">
                        <h1 className="break-words text-2xl font-semibold tracking-tight text-zinc-100 md:text-3xl">
                            {task.title}
                        </h1>

                        <div className="flex flex-wrap items-center gap-3">
                            <TaskStatusBadge status={task.status} />

                            <TaskPriorityBadge priority={task.priority} />
                        </div>
                    </div>

                    {canManage && (
                        <div className="flex flex-wrap items-center gap-2">
                            <TaskStatusSelect
                                taskId={task._id}
                                projectId={projectId}
                                status={task.status}
                                disabled={isFetching}
                            />

                            <TaskActions
                                task={task}
                                projectId={projectId}
                                canManage={canManage}
                                disabled={isFetching}
                                onArchived={() => setArchivedTaskId(taskId)}
                            />
                        </div>
                    )}
                </div>

                {(isAuthError || isProjectError) && (
                    <p className="rounded-lg border border-zinc-800 p-3 text-xs text-zinc-400">
                        Unable to verify your current permissions.
                        Task management actions are unavailable.
                    </p>
                )}
            </header>

            {/* Main content */}

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
                <div className="min-w-0 space-y-5">
                    <section className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/30 p-5">
                        <h2 className="font-medium text-zinc-100">
                            Description
                        </h2>

                        {task.description?.trim() ? (
                            <p className="whitespace-pre-wrap break-words text-sm leading-7 text-zinc-300">
                                {task.description}
                            </p>
                        ) : (
                            <p className="text-sm text-zinc-500">
                                No description provided.
                            </p>
                        )}
                    </section>
                    <TaskLabelSection
                        key={task._id}
                        task={task}
                        projectId={projectId}
                        canManage={canManage}
                        isProjectActive={
                            isProjectSuccess &&
                            project?.archived === false
                        }
                        disabled={isFetching}
                    />
                    <TaskAttachments
                        taskId={task._id}
                        projectId={projectId}
                        organizationId={
                            task.organizationId?._id ??
                            task.organizationId
                        }
                        isArchived={task.archived === true}
                    />
                    <TaskComments
                        taskId={task._id}
                        projectId={projectId}
                        organizationId={
                            task.organizationId?._id ??
                            task.organizationId
                        }
                        isArchived={task.archived === true}
                    />
                </div>

                <aside className="min-w-0">
                    <TaskInformation task={task} />
                </aside>
            </div>
        </div>
    );
}
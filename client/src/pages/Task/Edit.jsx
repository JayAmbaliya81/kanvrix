import {
    Link,
    useNavigate,
    useParams,
} from "react-router-dom";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";

import {
    ArrowLeft,
    AlertCircle,
    ShieldAlert,
    LoaderCircle,
} from "lucide-react";

import { toast } from "sonner";

import ROUTES from "@/constants/routes";
import QUERY_KEYS from "@/api/queryKeys";

import { TASK_PRIORITY } from "@/constants/task";

import { useCurrentUser } from "@/hooks/auth/useAuth";
import { useProject } from "@/hooks/project/useProject";

import {
    useTask,
    useUpdateTask,
} from "@/hooks/task/useTask";

import {
    updateTaskSchema,
} from "@/validation/task/task.schema";

import TaskForm from "./components/TaskForm";

function getId(value) {
    return typeof value === "object"
        ? value?._id
        : value;
}

function getDateInputValue(value) {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "";
    }

    return date.toISOString().slice(0, 10);
}

export default function EditTaskPage() {
    const { taskId } = useParams();

    const {
        data: task,
        isPending: isTaskPending,
        isError: isTaskError,
        error: taskError,
        refetch: refetchTask,
    } = useTask(taskId);

    const {
        data: authData,
        isPending: isAuthPending,
        isError: isAuthError,
        isSuccess: isAuthSuccess,
        refetch: refetchAuth,
    } = useCurrentUser();

    const projectId = getId(task?.projectId);

    const {
        data: project,
        isPending: isProjectPending,
        isError: isProjectError,
        isSuccess: isProjectSuccess,
        refetch: refetchProject,
    } = useProject(projectId);

    const currentUserId = authData?.user?._id;

    const managerId = getId(project?.managerId);

    const canManage = Boolean(
        isAuthSuccess &&
        isProjectSuccess &&
        currentUserId &&
        managerId &&
        String(currentUserId) === String(managerId)
    );

    const backTo = ROUTES.task.details(taskId);

    if (isTaskPending || isAuthPending) {
        return (
            <div className="flex min-h-80 items-center justify-center">
                <LoaderCircle className="size-6 animate-spin text-zinc-500" />
            </div>
        );
    }

    if (isTaskError || !task) {
        const isForbidden =
            taskError?.response?.status === 403;

        return (
            <div className="flex min-h-80 flex-col items-center justify-center gap-3 p-6 text-center">
                {isForbidden ? (
                    <ShieldAlert className="size-10 text-zinc-500" />
                ) : (
                    <AlertCircle className="size-10 text-zinc-500" />
                )}

                <h1 className="text-lg font-medium text-zinc-100">
                    {isForbidden
                        ? "Access denied"
                        : "Unable to load task"}
                </h1>

                <p className="max-w-md text-sm text-zinc-500">
                    {taskError?.response?.data?.message ||
                        taskError?.message ||
                        "The requested task is unavailable."}
                </p>

                {!isForbidden && (
                    <button
                        type="button"
                        onClick={() => refetchTask()}
                        className="rounded-lg border border-zinc-800 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
                    >
                        Try again
                    </button>
                )}

                <Link
                    to="/dashboard"
                    className="text-sm text-zinc-400 hover:text-zinc-100"
                >
                    Back to dashboard
                </Link>
            </div>
        );
    }

    if (projectId && isProjectPending) {
        return (
            <div className="flex min-h-80 items-center justify-center">
                <LoaderCircle className="size-6 animate-spin text-zinc-500" />
            </div>
        );
    }

    if (isAuthError || isProjectError || !project) {
        return (
            <div className="flex min-h-80 flex-col items-center justify-center gap-3 p-6 text-center">
                <AlertCircle className="size-10 text-zinc-500" />

                <h1 className="text-lg font-medium text-zinc-100">
                    Unable to verify permissions
                </h1>

                <p className="text-sm text-zinc-500">
                    Your authentication or project information
                    could not be loaded.
                </p>

                <button
                    type="button"
                    onClick={() => {
                        refetchAuth();

                        if (projectId) {
                            refetchProject();
                        }
                    }}
                    className="rounded-lg border border-zinc-800 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
                >
                    Try again
                </button>

                <Link
                    to={backTo}
                    className="text-sm text-zinc-400 hover:text-zinc-100"
                >
                    Back to task
                </Link>
            </div>
        );
    }

    if (!canManage) {
        return (
            <div className="flex min-h-80 flex-col items-center justify-center gap-3 p-6 text-center">
                <ShieldAlert className="size-10 text-zinc-500" />

                <h1 className="text-lg font-medium text-zinc-100">
                    Access denied
                </h1>

                <p className="text-sm text-zinc-500">
                    Only the project manager can edit this task.
                </p>

                <Link
                    to={ROUTES.task.list(projectId)}
                    className="rounded-lg border border-zinc-800 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
                >
                    Back to tasks
                </Link>
            </div>
        );
    }

    return (
        <EditTaskForm
            key={task._id}
            task={task}
            projectId={projectId}
        />
    );
}

function EditTaskForm({
    task,
    projectId,
}) {
    const navigate = useNavigate();

    const queryClient = useQueryClient();

    const mutation = useUpdateTask();

    const {
        register,
        handleSubmit,
        formState: {
            errors,
            isSubmitting,
            isDirty,
        },
    } = useForm({
        resolver: zodResolver(updateTaskSchema),

        defaultValues: {
            title: task.title ?? "",

            description: task.description ?? "",

            assigneeId: getId(task.assigneeId) ?? "",

            priority:
                task.priority ?? TASK_PRIORITY.MEDIUM,

            dueDate: getDateInputValue(task.dueDate),

            estimatedHours: task.estimatedHours ?? 0,

            spentHours: task.spentHours ?? 0,
        },
    });

    const onSubmit = async (values) => {
        if (!isDirty) {
            navigate(ROUTES.task.details(task._id));
            return;
        }

        try {
            const response = await mutation.mutateAsync({
                taskId: task._id,
                data: values,
            });

            toast.success(
                response?.message ||
                "Task updated successfully",
            );

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: QUERY_KEYS.task.detail(task._id),
                }),

                queryClient.invalidateQueries({
                    queryKey: QUERY_KEYS.task.lists(projectId),
                }),
            ]);

            navigate(
                ROUTES.task.details(task._id),
                { replace: true },
            );
        } catch (error) {
            toast.error(
                error?.response?.data?.message ||
                error?.message ||
                "Unable to update task",
            );
        }
    };

    return (
        <div className="mx-auto max-w-3xl space-y-6 p-4 md:p-6">
            <Link
                to={ROUTES.task.details(task._id)}
                className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-200"
            >
                <ArrowLeft className="size-4" />

                Back to task
            </Link>

            <div className="space-y-1">
                <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
                    Edit task
                </h1>

                <p className="break-words text-sm text-zinc-400">
                    Update {task.title}.
                </p>
            </div>

            <TaskForm
                mode="edit"
                register={register}
                errors={errors}
                onSubmit={handleSubmit(onSubmit)}
                isSubmitting={
                    isSubmitting || mutation.isPending
                }
                cancelTo={ROUTES.task.details(task._id)}
            />
        </div>
    );
}
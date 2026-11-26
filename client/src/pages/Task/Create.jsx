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
    LoaderCircle,
    ShieldAlert,
    Archive,
} from "lucide-react";

import { toast } from "sonner";

import ROUTES from "@/constants/routes";

import QUERY_KEYS from "@/api/queryKeys";

import {
    TASK_STATUS,
    TASK_PRIORITY,
} from "@/constants/task";

import { useCurrentUser } from "@/hooks/auth/useAuth";

import { useProject } from "@/hooks/project/useProject";

import { useCreateTask } from "@/hooks/task/useTask";

import { createTaskSchema } from "@/validation/task/task.schema";

import TaskForm from "./components/TaskForm";

export default function CreateTaskPage() {
    const { projectId } = useParams();

    const {
        data: authData,
        isPending: isAuthPending,
        isError: isAuthError,
        isSuccess: isAuthSuccess,
        refetch: refetchAuth,
    } = useCurrentUser();

    const {
        data: project,
        isPending: isProjectPending,
        isError: isProjectError,
        isSuccess: isProjectSuccess,
        refetch: refetchProject,
    } = useProject(projectId);

    const currentUser = authData?.user;

    const managerId =
        typeof project?.managerId === "object"
            ? project.managerId?._id
            : project?.managerId;

    const organizationId =
        typeof project?.organizationId === "object"
            ? project.organizationId?._id
            : project?.organizationId;

    const canManage = Boolean(
        isAuthSuccess &&
        isProjectSuccess &&
        currentUser?._id &&
        managerId &&
        String(currentUser._id) === String(managerId)
    );

    const backTo = ROUTES.task.list(projectId);

    if (isAuthPending || isProjectPending) {
        return (
            <div className="flex min-h-64 items-center justify-center">
                <LoaderCircle className="size-6 animate-spin text-zinc-500" />
            </div>
        );
    }

    if (isAuthError || isProjectError || !project) {
        return (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
                <AlertCircle className="size-9 text-zinc-500" />

                <h2 className="font-medium text-zinc-100">
                    Unable to load task creation
                </h2>

                <p className="text-sm text-zinc-500">
                    The project or authentication information
                    could not be loaded.
                </p>

                <button
                    type="button"
                    onClick={() => {
                        refetchAuth();
                        refetchProject();
                    }}
                    className="rounded-lg border border-zinc-800 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
                >
                    Try again
                </button>

                <Link
                    to={backTo}
                    className="text-sm text-zinc-400 hover:text-zinc-100"
                >
                    Back to tasks
                </Link>
            </div>
        );
    }

    if (!canManage) {
        return (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
                <ShieldAlert className="size-10 text-zinc-500" />

                <h2 className="text-lg font-medium text-zinc-100">
                    Access denied
                </h2>

                <p className="max-w-sm text-sm text-zinc-500">
                    Only the project manager can create tasks
                    in this project.
                </p>

                <Link
                    to={backTo}
                    className="mt-2 rounded-lg border border-zinc-800 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
                >
                    Back to tasks
                </Link>
            </div>
        );
    }

    if (project.archived !== false) {
        return (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
                <Archive className="size-10 text-zinc-500" />

                <h2 className="text-lg font-medium text-zinc-100">
                    Project unavailable for task creation
                </h2>

                <p className="text-sm text-zinc-500">
                    Tasks can only be created in non-archived projects.
                </p>

                <Link
                    to={backTo}
                    className="mt-2 text-sm text-zinc-300 hover:text-white"
                >
                    Back to tasks
                </Link>
            </div>
        );
    }

    if (!/^[a-fA-F0-9]{24}$/.test(organizationId ?? "")) {
        return (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
                <AlertCircle className="size-9 text-zinc-500" />

                <h2 className="font-medium text-zinc-100">
                    Organization information unavailable
                </h2>

                <p className="text-sm text-zinc-500">
                    A valid organization ID is required to create a task.
                </p>

                <Link
                    to={backTo}
                    className="text-sm text-zinc-300 hover:text-white"
                >
                    Back to tasks
                </Link>
            </div>
        );
    }

    return (
        <CreateTaskForm
            key={`${projectId}:${organizationId}`}
            projectId={projectId}
            organizationId={organizationId}
            projectTitle={project.title}
        />
    );
}

function CreateTaskForm({
    projectId,
    organizationId,
    projectTitle,
}) {
    const navigate = useNavigate();

    const queryClient = useQueryClient();

    const mutation = useCreateTask();

    const {
        register,
        handleSubmit,
        formState: {
            errors,
            isSubmitting,
        },
    } = useForm({
        resolver: zodResolver(createTaskSchema),

        defaultValues: {
            organizationId,
            projectId,

            title: "",
            description: "",
            assigneeId: "",

            status: TASK_STATUS.TODO,
            priority: TASK_PRIORITY.MEDIUM,

            dueDate: "",

            estimatedHours: 0,
            spentHours: 0,
        },
    });

    const onSubmit = async (values) => {
        try {
            const response = await mutation.mutateAsync({
                ...values,

                // Always use the loaded project context.
                organizationId,
                projectId,
            });

            toast.success(
                response?.message ||
                "Task created successfully",
            );

            await queryClient.invalidateQueries({
                queryKey: QUERY_KEYS.task.lists(projectId),
            });

            navigate(
                ROUTES.task.list(projectId),
                { replace: true },
            );
        } catch (error) {
            toast.error(
                error?.response?.data?.message ||
                error?.message ||
                "Unable to create task",
            );
        }
    };

    return (
        <div className="mx-auto max-w-3xl space-y-6 p-4 md:p-6">
            <Link
                to={ROUTES.task.list(projectId)}
                className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-200"
            >
                <ArrowLeft className="size-4" />

                Back to tasks
            </Link>

            <div className="space-y-1">
                <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
                    Create task
                </h1>

                <p className="text-sm text-zinc-400">
                    Create a new task in {projectTitle}.
                </p>
            </div>

            <TaskForm
                mode="create"
                register={register}
                errors={errors}
                onSubmit={handleSubmit(onSubmit)}
                isSubmitting={
                    isSubmitting || mutation.isPending
                }
                cancelTo={ROUTES.task.list(projectId)}
            />
        </div>
    );
}
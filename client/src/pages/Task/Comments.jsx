import {
    Link,
    useLocation,
    useParams,
} from "react-router-dom";

import {
    ArrowLeft,
    AlertCircle,
    LoaderCircle,
    MessageSquare,
    FileQuestion,
} from "lucide-react";

import ROUTES from "@/constants/routes";

import {
    useCommentTaskContext,
} from "@/hooks/comment/useCommentTaskContext";

import {
    commentTaskIdSchema,
} from "@/validation/comment/comment.schema";

import TaskComments from "./components/Comments/TaskComments";
import TaskAttachments from "./components/Attachments/TaskAttachments";

function CommentsPageLoading() {
    return (
        <div
            role="status"
            className="flex min-h-64 items-center justify-center gap-3"
        >
            <LoaderCircle className="size-5 animate-spin text-zinc-500" />

            <span className="text-sm text-zinc-500">
                Loading task discussion...
            </span>
        </div>
    );
}

function CommentsPageError({
    title,
    description,
    onRetry,
}) {
    return (
        <section className="space-y-3 rounded-xl border border-zinc-800 p-8 text-center">
            <AlertCircle className="mx-auto size-8 text-zinc-500" />

            <h2 className="font-medium text-zinc-200">
                {title}
            </h2>

            <p className="text-sm text-zinc-500">
                {description}
            </p>

            {onRetry && (
                <button
                    type="button"
                    onClick={onRetry}
                    className="
                        rounded-lg border border-zinc-800
                        px-4 py-2 text-sm text-zinc-300
                        hover:bg-zinc-800
                    "
                >
                    Try again
                </button>
            )}
        </section>
    );
}

function TaskDiscussion({
    projectId,
    taskId,
    navigationContext,
}) {
    const {
        data: task,
        isPending,
        isFetching,
        isError,
        isFetchedAfterMount,
        error,
        refetch,
    } = useCommentTaskContext(
        projectId,
        taskId,
        navigationContext,
    );

    return (
        <main className="mx-auto max-w-4xl space-y-6">
            <header className="space-y-4">
                <Link
                    to={ROUTES.task.list(projectId)}
                    className="
                        inline-flex items-center gap-2
                        text-sm text-zinc-500
                        hover:text-zinc-200
                    "
                >
                    <ArrowLeft className="size-4" />

                    Back to tasks
                </Link>

                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-zinc-500">
                        <MessageSquare className="size-4" />

                        Task discussion
                    </div>

                    <h1 className="wrap-anywhere text-2xl font-semibold text-zinc-100">
                        {task?.title || "Task comments"}
                    </h1>

                    <p className="text-sm text-zinc-500">
                        Share updates, discuss progress
                        and reply to comments.
                    </p>
                </div>
            </header>

            {isError ? (
                <CommentsPageError
                    title="Unable to load task context"
                    description={
                        error?.response?.data?.message ||
                        error?.message ||
                        "The task could not be loaded."
                    }
                    onRetry={() => refetch()}
                />
            ) : isPending ||
                !isFetchedAfterMount ? (
                <CommentsPageLoading />
            ) : !task ? (
                <section className="space-y-3 rounded-xl border border-zinc-800 p-8 text-center">
                    <FileQuestion className="mx-auto size-8 text-zinc-500" />

                    <h2 className="font-medium text-zinc-200">
                        Task unavailable
                    </h2>

                    <p className="text-sm text-zinc-500">
                        This task could not be found
                        among the project's active tasks.
                    </p>
                </section>
            ) : (
                <div className="space-y-6">
                    <TaskAttachments
                        taskId={task._id}
                        projectId={task.projectId}
                        organizationId={task.organizationId}
                        disabled={isFetching}
                    />

                    <TaskComments
                        taskId={task._id}
                        projectId={task.projectId}
                        organizationId={task.organizationId}
                        disabled={isFetching}
                    />
                </div>
            )}
        </main>
    );
}

export default function TaskCommentsPage() {
    const {
        projectId,
        taskId,
    } = useParams();

    const location = useLocation();

    const validIds = [
        projectId,
        taskId,
    ].every(
        (id) =>
            commentTaskIdSchema.safeParse(id).success,
    );

    if (!validIds) {
        return (
            <CommentsPageError
                title="Invalid task discussion"
                description="A valid project and task ID are required."
            />
        );
    }

    return (
        <TaskDiscussion
            key={`${projectId}:${taskId}`}
            projectId={projectId}
            taskId={taskId}
            navigationContext={
                location.state?.taskContext
            }
        />
    );
}
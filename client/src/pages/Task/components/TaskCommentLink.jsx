import { Link } from "react-router-dom";
import { MessageSquare } from "lucide-react";
import { clsx } from "clsx";

import ROUTES from "@/constants/routes";

import {
    getCommentId,
} from "@/utils/comment";

import {
    commentTaskIdSchema,
} from "@/validation/comment/comment.schema";

export default function TaskCommentLink({
    task,
    disabled = false,
    className,
}) {
    const taskId = getCommentId(task);
    const projectId = getCommentId(task?.projectId);
    const organizationId = getCommentId(
        task?.organizationId,
    );

    const hasValidContext = [
        taskId,
        projectId,
        organizationId,
    ].every(
        (id) =>
            commentTaskIdSchema.safeParse(id).success,
    );

    if (
        !hasValidContext ||
        task?.archived === true
    ) {
        return null;
    }

    const commentCount = Array.isArray(
        task.comments,
    )
        ? task.comments.length
        : null;

    const classes = clsx(
        "inline-flex items-center gap-1.5",
        "rounded-md px-2 py-1.5",
        "text-xs font-medium text-zinc-400",
        className,
    );

    const content = (
        <>
            <MessageSquare className="size-3.5" />

            <span>Comments</span>

            {commentCount !== null && (
                <span className="tabular-nums text-zinc-500">
                    {commentCount}
                </span>
            )}
        </>
    );

    if (disabled) {
        return (
            <span
                aria-disabled="true"
                className={clsx(
                    classes,
                    "cursor-not-allowed opacity-40",
                )}
            >
                {content}
            </span>
        );
    }

    return (
        <Link
            to={ROUTES.task.comments(
                projectId,
                taskId,
            )}
            state={{
                taskContext: {
                    _id: taskId,
                    projectId,
                    organizationId,
                    title: task.title,
                },
            }}
            onClick={(event) =>
                event.stopPropagation()
            }
            onDragStart={(event) => {
                event.preventDefault();
                event.stopPropagation();
            }}
            draggable={false}
            aria-label={`Comments for ${task.title || "task"}`}
            className={clsx(
                classes,
                "hover:bg-zinc-800",
                "hover:text-zinc-200",
            )}
        >
            {content}
        </Link>
    );
}
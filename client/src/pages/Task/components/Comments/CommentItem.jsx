import {
    CornerUpLeft,
    Paperclip,
    AtSign,
} from "lucide-react";

import CommentAuthor from "./CommentAuthor";
import CommentAttachments from "./CommentAttachments";

import {
    getCommentId,
    getCommentAuthorName,
    getCommentPreview,
    formatCommentDate,
} from "@/utils/comment";

function ReplyContext({
    parentComment,
}) {
    if (!parentComment) {
        return (
            <div className="flex items-center gap-2 text-xs text-zinc-500">
                <CornerUpLeft className="size-3 shrink-0" />

                <span>
                    Reply to a comment not available
                    on this page
                </span>
            </div>
        );
    }

    return (
        <div className="space-y-1 rounded-r-md border-l-2 border-zinc-700 bg-zinc-900/60 px-3 py-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                <CornerUpLeft className="size-3 shrink-0" />

                <span className="truncate">
                    Replying to{" "}
                    {getCommentAuthorName(
                        parentComment.authorId,
                    )}
                </span>
            </div>

            <p className="break-words text-xs text-zinc-500">
                {getCommentPreview(
                    parentComment.message,
                )}
            </p>
        </div>
    );
}

function CommentRelations({ comment }) {
    const mentionCount = Array.isArray(
        comment.mentions,
    )
        ? comment.mentions.length
        : 0;

    const attachmentCount = Array.isArray(
        comment.attachments,
    )
        ? comment.attachments.length
        : 0;

    if (!mentionCount && !attachmentCount) {
        return null;
    }

    return (
        <div className="flex flex-wrap items-center gap-3">
            {mentionCount > 0 && (
                <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500">
                    <AtSign className="size-3" />

                    {mentionCount}{" "}
                    {mentionCount === 1
                        ? "mention"
                        : "mentions"}
                </span>
            )}

            {attachmentCount > 0 && (
                <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500">
                    <Paperclip className="size-3" />

                    {attachmentCount}{" "}
                    {attachmentCount === 1
                        ? "attachment"
                        : "attachments"}
                </span>
            )}
        </div>
    );
}

export default function CommentItem({
    taskId,
    comment,
    parentComment,
    onReply,
    canReply = false,
    disabled = false,
}) {
    const authorName =
        getCommentAuthorName(comment.authorId);

    const isReply = Boolean(
        getCommentId(comment.parentComment),
    );

    const createdDate = formatCommentDate(
        comment.createdAt,
    );

    const editedDate = comment.editedAt
        ? formatCommentDate(comment.editedAt)
        : undefined;

    return (
        <article className="flex min-w-0 items-start gap-3 py-4">
            <CommentAuthor
                author={comment.authorId}
            />

            <div className="min-w-0 flex-1 space-y-2">
                <header className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="break-all text-sm font-medium text-zinc-200">
                        {authorName}
                    </span>

                    <time
                        dateTime={comment.createdAt}
                        className="text-xs text-zinc-500"
                    >
                        {createdDate}
                    </time>

                    {comment.edited && (
                        <span
                            title={editedDate}
                            className="text-xs text-zinc-500"
                        >
                            · Edited
                        </span>
                    )}
                </header>

                {isReply && (
                    <ReplyContext
                        parentComment={parentComment}
                    />
                )}

                <p className="whitespace-pre-wrap wrap-anywhere text-sm leading-relaxed text-zinc-300">
                    {comment.message}
                </p>
                <CommentAttachments
                    taskId={taskId}
                    attachments={comment.attachments}
                />
                <CommentRelations
                    comment={comment}
                />

                {canReply &&
                    typeof onReply === "function" && (
                        <button
                            type="button"
                            disabled={disabled}
                            onClick={() => onReply(comment)}
                            className="
                                inline-flex items-center
                                gap-1.5 rounded-md py-1
                                text-xs font-medium
                                text-zinc-500
                                hover:text-zinc-200
                                disabled:opacity-50
                            "
                        >
                            <CornerUpLeft className="size-3" />

                            Reply
                        </button>
                    )}
            </div>
        </article>
    );
}
import {
    CornerUpLeft,
    X,
} from "lucide-react";

import {
    getCommentAuthorName,
    getCommentPreview,
} from "@/utils/comment";

export default function CommentReplyPreview({
    comment,
    onCancel,
    disabled = false,
}) {
    if (!comment) {
        return null;
    }

    const authorName = getCommentAuthorName(
        comment.authorId,
    );

    return (
        <div className="flex items-start gap-3 rounded-r-lg border-l-2 border-zinc-600 bg-zinc-900 p-3">
            <CornerUpLeft className="mt-0.5 size-4 shrink-0 text-zinc-500" />

            <div className="min-w-0 flex-1 space-y-1">
                <p className="wrap-anywhere text-xs font-medium text-zinc-300">
                    Replying to {authorName}
                </p>

                <p className="wrap-anywhere text-xs text-zinc-500">
                    {getCommentPreview(
                        comment.message,
                        150,
                    )}
                </p>
            </div>

            <button
                type="button"
                aria-label="Cancel reply"
                title="Cancel reply"
                disabled={disabled}
                onClick={onCancel}
                className="
                    shrink-0 rounded-md p-1
                    text-zinc-500 hover:bg-zinc-800
                    hover:text-zinc-200
                    disabled:opacity-50
                "
            >
                <X className="size-4" />
            </button>
        </div>
    );
}
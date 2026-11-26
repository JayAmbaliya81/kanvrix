import { useState } from "react";
import { clsx } from "clsx";

import {
    getCommentAuthorName,
    getCommentAuthorInitials,
} from "@/utils/comment";

function CommentAvatar({
    src,
    initials,
    size,
}) {
    const [hasError, setHasError] =
        useState(false);

    const sizeClass =
        size === "sm"
            ? "size-8 text-xs"
            : "size-10 text-sm";

    return (
        <div
            aria-hidden="true"
            className={clsx(
                "flex shrink-0 items-center",
                "justify-center overflow-hidden",
                "rounded-full border border-zinc-800",
                "bg-zinc-800 font-medium text-zinc-300",
                sizeClass,
            )}
        >
            {src && !hasError ? (
                <img
                    src={src}
                    alt=""
                    loading="lazy"
                    onError={() => setHasError(true)}
                    className="size-full object-cover"
                />
            ) : (
                <span>{initials}</span>
            )}
        </div>
    );
}

export default function CommentAuthor({
    author,
    size = "md",
}) {
    const name = getCommentAuthorName(author);

    const initials =
        getCommentAuthorInitials(author);

    const avatarUrl =
        typeof author?.avatarUrl === "string"
            ? author.avatarUrl.trim()
            : "";

    return (
        <CommentAvatar
            key={`${name}:${avatarUrl}`}
            src={avatarUrl}
            initials={initials}
            size={size}
        />
    );
}
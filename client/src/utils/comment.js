export function getCommentId(value) {
    const id =
        typeof value === "string"
            ? value
            : value?._id;

    return typeof id === "string"
        ? id
        : null;
}

export function getCommentAuthorName(author) {
    if (
        typeof author?.name === "string" &&
        author.name.trim()
    ) {
        return author.name.trim();
    }

    if (
        typeof author?.email === "string" &&
        author.email.trim()
    ) {
        return author.email.trim();
    }

    return "Unknown user";
}

export function getCommentAuthorInitials(author) {
    const name = getCommentAuthorName(author);

    if (name === "Unknown user") {
        return "?";
    }

    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase();
}

export function formatCommentDate(value) {
    if (!value) {
        return "Unknown date";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Unknown date";
    }

    return new Intl.DateTimeFormat(
        undefined,
        {
            dateStyle: "medium",
            timeStyle: "short",
        },
    ).format(date);
}

export function createCommentLookup(comments = []) {
    const lookup = new Map();

    if (!Array.isArray(comments)) {
        return lookup;
    }

    for (const comment of comments) {
        const id = getCommentId(comment);

        if (id) {
            lookup.set(id, comment);
        }
    }

    return lookup;
}

export function getParentComment(
    comment,
    commentLookup,
) {
    const parentId = getCommentId(
        comment?.parentComment,
    );

    if (
        !parentId ||
        parentId === getCommentId(comment)
    ) {
        return null;
    }

    return commentLookup?.get(parentId) ?? null;
}

export function getCommentPreview(
    message,
    maxLength = 120,
) {
    if (typeof message !== "string") {
        return "";
    }

    const text = message
        .replace(/\s+/g, " ")
        .trim();

    if (text.length <= maxLength) {
        return text;
    }

    return `${text.slice(0, maxLength).trimEnd()}…`;
}
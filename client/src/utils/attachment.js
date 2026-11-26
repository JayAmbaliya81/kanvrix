import {
    ATTACHMENT_ALLOWED_MIME_PREFIXES,
    ATTACHMENT_ALLOWED_MIME_TYPES,
    ATTACHMENT_FILE_TYPE_LABELS,
} from "@/constants/attachment";

export function getAttachmentId(value) {
    const id =
        typeof value === "string"
            ? value
            : value?._id;

    return typeof id === "string"
        ? id
        : null;
}

export function isAllowedAttachmentMimeType(
    mimeType,
) {
    if (
        typeof mimeType !== "string" ||
        !mimeType
    ) {
        return false;
    }

    return (
        ATTACHMENT_ALLOWED_MIME_PREFIXES.some(
            (prefix) =>
                mimeType.startsWith(prefix),
        ) ||
        ATTACHMENT_ALLOWED_MIME_TYPES.includes(
            mimeType,
        )
    );
}

export function formatAttachmentSize(bytes) {
    if (
        typeof bytes !== "number" ||
        !Number.isFinite(bytes) ||
        bytes < 0
    ) {
        return "Unknown size";
    }

    if (bytes === 0) {
        return "0 B";
    }

    const units = [
        "B",
        "KB",
        "MB",
        "GB",
        "TB",
    ];

    const unitIndex = Math.min(
        Math.max(
            0,
            Math.floor(
                Math.log(bytes) /
                Math.log(1024),
            ),
        ),
        units.length - 1,
    );

    const size =
        bytes / Math.pow(1024, unitIndex);

    return `${Number(size.toFixed(2))} ${units[unitIndex]}`;
}

export function getAttachmentFileName(
    attachment,
) {
    return (
        attachment?.originalFileName ||
        attachment?.fileName ||
        "Unnamed attachment"
    );
}

export function getAttachmentTypeLabel(
    fileType,
) {
    return (
        ATTACHMENT_FILE_TYPE_LABELS[fileType] ||
        ATTACHMENT_FILE_TYPE_LABELS.OTHER
    );
}

export function getAttachmentUploaderName(
    uploader,
) {
    return (
        uploader?.name?.trim() ||
        uploader?.email?.trim() ||
        "Unknown user"
    );
}

export function formatAttachmentDate(value) {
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

export function getSafeAttachmentUrl(value) {
    if (
        typeof value !== "string" ||
        !value.trim()
    ) {
        return null;
    }

    try {
        const url = new URL(value);

        if (
            url.protocol !== "https:" ||
            url.username ||
            url.password
        ) {
            return null;
        }

        return url.href;
    } catch {
        return null;
    }
}

export function getAttachmentPagination(data) {
    const totalDocs = data?.totalDocs ?? 0;
    const page = data?.page ?? 1;
    const limit = data?.limit ?? 10;

    const totalPages = Math.max(
        1,
        Math.ceil(totalDocs / limit),
    );

    return {
        totalDocs,
        page,
        limit,
        totalPages,

        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,

        start:
            totalDocs > 0 &&
            page <= totalPages
                ? (page - 1) * limit + 1
                : 0,

        end:
            page <= totalPages
                ? Math.min(
                    page * limit,
                    totalDocs,
                )
                : 0,
    };
}
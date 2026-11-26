import { useState } from "react";
import { clsx } from "clsx";

import {
    getSafeAttachmentUrl,
    getAttachmentFileName,
} from "@/utils/attachment";

import AttachmentIcon from "./AttachmentIcon";

const PREVIEWABLE_IMAGE_TYPES = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/avif",
    "image/bmp",
]);

function ImageThumbnail({
    attachment,
    url,
    className,
}) {
    const [hasError, setHasError] =
        useState(false);

    if (hasError) {
        return (
            <AttachmentIcon
                fileType={attachment.fileType}
                className={className}
            />
        );
    }

    return (
        <div
            className={clsx(
                "size-12 shrink-0 overflow-hidden",
                "rounded-lg border border-zinc-800",
                "bg-zinc-900",
                className,
            )}
        >
            <img
                src={url}
                alt={getAttachmentFileName(
                    attachment,
                )}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setHasError(true)}
                className="size-full object-cover"
            />
        </div>
    );
}

export default function AttachmentThumbnail({
    attachment,
    className,
}) {
    const url = getSafeAttachmentUrl(
        attachment?.url,
    );

    const canPreview =
        Boolean(url) &&
        PREVIEWABLE_IMAGE_TYPES.has(
            attachment?.mimeType,
        );

    if (!canPreview) {
        return (
            <AttachmentIcon
                fileType={attachment?.fileType}
                className={className}
            />
        );
    }

    return (
        <ImageThumbnail
            key={url}
            attachment={attachment}
            url={url}
            className={className}
        />
    );
}
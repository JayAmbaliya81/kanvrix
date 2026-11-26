import { useRef, useState } from "react";

import {
    ExternalLink,
    Download,
    Trash2,
    LoaderCircle,
} from "lucide-react";

import { clsx } from "clsx";
import { toast } from "sonner";

import {
    getSafeAttachmentUrl,
    getAttachmentFileName,
} from "@/utils/attachment";

const actionClass = `
    inline-flex size-8 shrink-0
    items-center justify-center
    rounded-md text-zinc-500
    hover:bg-zinc-800
    hover:text-zinc-200
    focus-visible:outline-2
    focus-visible:outline-zinc-500
    disabled:cursor-not-allowed
    disabled:opacity-40
`;

export default function AttachmentActions({
    attachment,
    onDelete,
    disabled = false,
}) {
    const downloadLock = useRef(false);

    const [isDownloading, setIsDownloading] =
        useState(false);

    const url = getSafeAttachmentUrl(
        attachment?.url,
    );

    const fileName =
        getAttachmentFileName(attachment);

    const handleDownload = async () => {
        if (
            !url ||
            disabled ||
            downloadLock.current
        ) {
            return;
        }

        downloadLock.current = true;
        setIsDownloading(true);

        let objectUrl = null;
        let link = null;

        try {
            const response = await fetch(url, {
                credentials: "omit",
                referrerPolicy: "no-referrer",
            });

            if (!response.ok) {
                throw new Error(
                    "Unable to retrieve the file.",
                );
            }

            const blob = await response.blob();

            objectUrl = URL.createObjectURL(blob);

            link = document.createElement("a");

            link.href = objectUrl;
            link.download = fileName;

            document.body.appendChild(link);
            link.click();
        } catch {
            toast.error(
                "Download unavailable. Try opening the file instead.",
            );
        } finally {
            link?.remove();

            if (objectUrl) {
                const temporaryUrl = objectUrl;

                window.setTimeout(() => {
                    URL.revokeObjectURL(
                        temporaryUrl,
                    );
                }, 1000);
            }

            downloadLock.current = false;
            setIsDownloading(false);
        }
    };

    const controlsDisabled =
        disabled || isDownloading;

    return (
        <div className="flex shrink-0 items-center gap-1">
            {url && !disabled ? (
                <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    referrerPolicy="no-referrer"
                    aria-label={`Open ${fileName}`}
                    title="Open attachment"
                    className={actionClass}
                >
                    <ExternalLink className="size-4" />
                </a>
            ) : (
                <button
                    type="button"
                    disabled
                    aria-label="Open attachment unavailable"
                    className={actionClass}
                >
                    <ExternalLink className="size-4" />
                </button>
            )}

            <button
                type="button"
                disabled={
                    controlsDisabled || !url
                }
                onClick={handleDownload}
                aria-label={`Download ${fileName}`}
                title="Download attachment"
                className={actionClass}
            >
                {isDownloading ? (
                    <LoaderCircle className="size-4 animate-spin" />
                ) : (
                    <Download className="size-4" />
                )}
            </button>

            {typeof onDelete === "function" && (
                <button
                    type="button"
                    disabled={controlsDisabled}
                    onClick={() =>
                        onDelete(attachment)
                    }
                    aria-label={`Delete ${fileName}`}
                    title="Delete attachment"
                    className={clsx(
                        actionClass,
                        "hover:bg-red-950/30",
                        "hover:text-red-400",
                    )}
                >
                    <Trash2 className="size-4" />
                </button>
            )}
        </div>
    );
}
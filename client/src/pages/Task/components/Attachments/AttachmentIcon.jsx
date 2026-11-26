import {
    Image,
    Video,
    FileText,
    Music,
    FileArchive,
    File,
} from "lucide-react";

import { clsx } from "clsx";

import {
    ATTACHMENT_FILE_TYPE,
} from "@/constants/attachment";

const FILE_TYPE_CONFIG = {
    [ATTACHMENT_FILE_TYPE.IMAGE]: {
        icon: Image,
        className: "text-blue-400",
    },

    [ATTACHMENT_FILE_TYPE.VIDEO]: {
        icon: Video,
        className: "text-violet-400",
    },

    [ATTACHMENT_FILE_TYPE.DOCUMENT]: {
        icon: FileText,
        className: "text-red-400",
    },

    [ATTACHMENT_FILE_TYPE.AUDIO]: {
        icon: Music,
        className: "text-emerald-400",
    },

    [ATTACHMENT_FILE_TYPE.ARCHIVE]: {
        icon: FileArchive,
        className: "text-amber-400",
    },

    [ATTACHMENT_FILE_TYPE.OTHER]: {
        icon: File,
        className: "text-zinc-400",
    },
};

export default function AttachmentIcon({
    fileType,
    className,
}) {
    const config =
        FILE_TYPE_CONFIG[fileType] ??
        FILE_TYPE_CONFIG[
            ATTACHMENT_FILE_TYPE.OTHER
        ];

    const Icon = config.icon;

    return (
        <div
            aria-hidden="true"
            className={clsx(
                "flex size-12 shrink-0",
                "items-center justify-center",
                "rounded-lg border border-zinc-800",
                "bg-zinc-900",
                className,
            )}
        >
            <Icon
                className={clsx(
                    "size-5",
                    config.className,
                )}
            />
        </div>
    );
}
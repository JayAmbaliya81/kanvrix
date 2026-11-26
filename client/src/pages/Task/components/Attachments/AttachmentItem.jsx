import {
    CalendarDays,
    UserRound,
} from "lucide-react";

import {
    getAttachmentFileName,
    getAttachmentTypeLabel,
    getAttachmentUploaderName,
    formatAttachmentSize,
    formatAttachmentDate,
} from "@/utils/attachment";

import AttachmentThumbnail from "./AttachmentThumbnail";
import AttachmentActions from "./AttachmentActions";

export default function AttachmentItem({
    attachment,
    onDelete,
    disabled = false,
}) {
    const fileName =
        getAttachmentFileName(attachment);

    const typeLabel =
        getAttachmentTypeLabel(
            attachment.fileType,
        );

    const uploaderName =
        getAttachmentUploaderName(
            attachment.uploadedBy,
        );

    const fileSize =
        formatAttachmentSize(
            attachment.size,
        );

    const uploadDate =
        formatAttachmentDate(
            attachment.createdAt,
        );

    const extension =
        attachment.extension?.toUpperCase();

    return (
        <article
            className="
                flex min-w-0 flex-wrap
                items-start gap-3 px-1 py-4
                sm:flex-nowrap
            "
        >
            <AttachmentThumbnail
                attachment={attachment}
            />

            <div className="min-w-0 flex-1 space-y-2">
                <p
                    title={fileName}
                    className="
                        wrap-anywhere text-sm
                        font-medium text-zinc-200
                    "
                >
                    {fileName}
                </p>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500">
                    <span>{typeLabel}</span>

                    <span aria-hidden="true">·</span>

                    <span className="tabular-nums">
                        {fileSize}
                    </span>

                    {extension && (
                        <>
                            <span aria-hidden="true">
                                ·
                            </span>

                            <span>{extension}</span>
                        </>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-zinc-500">
                    <div
                        title={`Uploaded by ${uploaderName}`}
                        className="flex min-w-0 items-center gap-1.5"
                    >
                        <UserRound className="size-3.5 shrink-0" />

                        <span className="wrap-anywhere">
                            {uploaderName}
                        </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                        <CalendarDays className="size-3.5 shrink-0" />

                        <span>{uploadDate}</span>
                    </div>
                </div>
            </div>

            <div className="ml-auto flex justify-end">
                <AttachmentActions
                    attachment={attachment}
                    onDelete={onDelete}
                    disabled={disabled}
                />
            </div>
        </article>
    );
}
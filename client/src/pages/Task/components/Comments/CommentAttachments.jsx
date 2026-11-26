import { useMemo } from "react";

import {
    AlertCircle,
    FileQuestion,
    LoaderCircle,
    Paperclip,
} from "lucide-react";

import {
    useAttachmentCatalog,
} from "@/hooks/attachment/useAttachmentCatalog";

import {
    getAttachmentFileName,
    formatAttachmentSize,
} from "@/utils/attachment";

import {
    getCommentAttachmentIds,
    createAttachmentLookup,
    resolveCommentAttachments,
} from "@/utils/commentAttachments";

import AttachmentThumbnail from "../Attachments/AttachmentThumbnail";
import AttachmentActions from "../Attachments/AttachmentActions";

const EMPTY_ATTACHMENTS = [];

function UnavailableAttachment() {
    return (
        <div className="flex items-center gap-3 rounded-lg border border-dashed border-zinc-800 p-3">
            <FileQuestion className="size-5 shrink-0 text-zinc-600" />

            <div className="min-w-0">
                <p className="text-xs font-medium text-zinc-400">
                    Attachment unavailable
                </p>

                <p className="mt-1 text-xs text-zinc-600">
                    This file may have been deleted.
                </p>
            </div>
        </div>
    );
}

function CommentAttachmentItem({
    attachment,
    disabled,
}) {
    return (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-900/40 p-3">
            <AttachmentThumbnail
                attachment={attachment}
            />

            <div className="min-w-0 flex-1">
                <p className="wrap-anywhere text-xs font-medium text-zinc-300">
                    {getAttachmentFileName(
                        attachment,
                    )}
                </p>

                <p className="mt-1 text-xs text-zinc-500">
                    {formatAttachmentSize(
                        attachment.size,
                    )}
                </p>
            </div>

            <AttachmentActions
                attachment={attachment}
                disabled={disabled}
            />
        </div>
    );
}

export default function CommentAttachments({
    taskId,
    attachments = [],
}) {
    const ids =
        getCommentAttachmentIds(
            attachments,
        );

    const {
        data,
        isPending,
        isFetching,
        isError,
        refetch,
    } = useAttachmentCatalog(
        taskId,
        ids.length > 0,
    );

    const catalog =
        data ?? EMPTY_ATTACHMENTS;

    const lookup = useMemo(
        () => createAttachmentLookup(catalog),
        [catalog],
    );

    if (ids.length === 0) {
        return null;
    }

    const resolved =
        resolveCommentAttachments(
            ids,
            lookup,
        );

    return (
        <section
            aria-label="Comment attachments"
            className="space-y-2"
        >
            <div className="flex items-center gap-2 text-xs text-zinc-500">
                <Paperclip className="size-3.5" />

                <span>
                    {ids.length} attachment
                    {ids.length !== 1 ? "s" : ""}
                </span>
            </div>

            {isPending ? (
                <div className="flex items-center gap-2 py-2 text-xs text-zinc-500">
                    <LoaderCircle className="size-3.5 animate-spin" />

                    Loading attachments...
                </div>
            ) : isError ? (
                <div
                    role="alert"
                    className="flex flex-wrap items-center gap-2 rounded-lg border border-zinc-800 p-3"
                >
                    <AlertCircle className="size-4 text-zinc-500" />

                    <p className="flex-1 text-xs text-zinc-400">
                        Unable to resolve attachments.
                    </p>

                    <button
                        type="button"
                        disabled={isFetching}
                        onClick={() => refetch()}
                        className="text-xs text-zinc-300 underline disabled:opacity-40"
                    >
                        Retry
                    </button>
                </div>
            ) : (
                <div className="space-y-2">
                    {resolved.map(
                        ({ id, attachment }) =>
                            attachment ? (
                                <CommentAttachmentItem
                                    key={id}
                                    attachment={attachment}
                                    disabled={isFetching}
                                />
                            ) : isFetching ? (
                                <div
                                    key={id}
                                    className="text-xs text-zinc-500"
                                >
                                    Checking attachment...
                                </div>
                            ) : (
                                <UnavailableAttachment
                                    key={id}
                                />
                            ),
                    )}
                </div>
            )}
        </section>
    );
}
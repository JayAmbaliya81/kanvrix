import {
    useMemo,
    useState,
} from "react";

import {
    Paperclip,
    File,
    X,
} from "lucide-react";

import {
    useAttachmentCatalog,
} from "@/hooks/attachment/useAttachmentCatalog";

import {
    getAttachmentFileName,
} from "@/utils/attachment";

import {
    getCommentAttachmentIds,
    createAttachmentLookup,
} from "@/utils/commentAttachments";

import CommentAttachmentPicker from "./CommentAttachmentPicker";

const EMPTY_ATTACHMENTS = [];

export default function CommentAttachmentField({
    taskId,
    value = [],
    onChange,
    disabled = false,
    error,
}) {
    const [isPickerOpen, setIsPickerOpen] =
        useState(false);

    const selectedIds =
        getCommentAttachmentIds(value);

    const {
        data,
        isPending,
        isFetching,
        isError,
    } = useAttachmentCatalog(
        taskId,
        selectedIds.length > 0 ||
        isPickerOpen,
    );

    const attachments =
        data ?? EMPTY_ATTACHMENTS;

    const lookup = useMemo(
        () => createAttachmentLookup(attachments),
        [attachments],
    );

    const handleRemove = (id) => {
        if (disabled) {
            return;
        }

        onChange(
            selectedIds.filter(
                (selectedId) =>
                    selectedId !== id,
            ),
        );
    };

    const handleApply = (ids) => {
        if (disabled) {
            return;
        }

        onChange(ids);
        setIsPickerOpen(false);
    };

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
                <button
                    type="button"
                    disabled={disabled}
                    onClick={() =>
                        setIsPickerOpen(true)
                    }
                    className="
                        inline-flex items-center gap-2
                        rounded-md px-2 py-1.5
                        text-xs text-zinc-400
                        hover:bg-zinc-800
                        hover:text-zinc-200
                        disabled:opacity-40
                    "
                >
                    <Paperclip className="size-4" />

                    Attach files

                    {selectedIds.length > 0 && (
                        <span className="tabular-nums">
                            ({selectedIds.length})
                        </span>
                    )}
                </button>

                {selectedIds.length > 0 && (
                    <button
                        type="button"
                        disabled={disabled}
                        onClick={() => onChange([])}
                        className="text-xs text-zinc-500 hover:text-zinc-200 disabled:opacity-40"
                    >
                        Clear all
                    </button>
                )}
            </div>

            {selectedIds.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {selectedIds.map((id) => {
                        const attachment =
                            lookup.get(id);

                        const isUnavailable =
                            !attachment &&
                            !isPending &&
                            !isFetching &&
                            !isError;

                        return (
                            <div
                                key={id}
                                className="
                                    flex max-w-full
                                    items-center gap-2
                                    rounded-md border
                                    border-zinc-800
                                    bg-zinc-900 px-2 py-1.5
                                "
                            >
                                <File className="size-3.5 shrink-0 text-zinc-500" />

                                <span
                                    className={
                                        isUnavailable
                                            ? "wrap-anywhere text-xs text-amber-400"
                                            : "wrap-anywhere text-xs text-zinc-300"
                                    }
                                >
                                    {attachment
                                        ? getAttachmentFileName(
                                            attachment,
                                        )
                                        : isUnavailable
                                            ? "Unavailable attachment"
                                            : "Attachment"}
                                </span>

                                <button
                                    type="button"
                                    disabled={disabled}
                                    onClick={() =>
                                        handleRemove(id)
                                    }
                                    aria-label="Remove attachment reference"
                                    className="shrink-0 text-zinc-500 hover:text-zinc-200 disabled:opacity-40"
                                >
                                    <X className="size-3.5" />
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}

            {error && (
                <p role="alert" className="text-xs text-red-400">
                    {error}
                </p>
            )}

            {isPickerOpen && (
                <CommentAttachmentPicker
                    taskId={taskId}
                    value={selectedIds}
                    onApply={handleApply}
                    onClose={() =>
                        setIsPickerOpen(false)
                    }
                />
            )}
        </div>
    );
}
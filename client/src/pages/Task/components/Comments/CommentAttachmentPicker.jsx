import {
    useEffect,
    useId,
    useRef,
    useState,
} from "react";

import {
    AlertCircle,
    LoaderCircle,
    Paperclip,
    Search,
    X,
} from "lucide-react";

import {
    useAttachmentCatalog,
} from "@/hooks/attachment/useAttachmentCatalog";

import {
    getAttachmentId,
    getAttachmentFileName,
    formatAttachmentSize,
} from "@/utils/attachment";

import {
    getCommentAttachmentIds,
    createAttachmentLookup,
} from "@/utils/commentAttachments";

import AttachmentThumbnail from "../Attachments/AttachmentThumbnail";

const EMPTY_ATTACHMENTS = [];

export default function CommentAttachmentPicker({
    taskId,
    value = [],
    onApply,
    onClose,
}) {
    const dialogRef = useRef(null);
    const titleId = useId();

    const [search, setSearch] = useState("");

    const [selected, setSelected] = useState(
        () => new Set(
            getCommentAttachmentIds(value),
        ),
    );

    const {
        data,
        isPending,
        isFetching,
        isError,
        refetch,
    } = useAttachmentCatalog(taskId);

    const attachments =
        data ?? EMPTY_ATTACHMENTS;

    const lookup =
        createAttachmentLookup(attachments);

    const normalizedSearch =
        search.trim().toLowerCase();

    const visibleAttachments =
        attachments.filter((attachment) =>
            getAttachmentFileName(attachment)
                .toLowerCase()
                .includes(normalizedSearch),
        );

    const validSelectedIds =
        Array.from(selected).filter(
            (id) => lookup.has(id),
        );

    const unavailableCount =
        selected.size -
        validSelectedIds.length;

    useEffect(() => {
        const dialog = dialogRef.current;

        if (dialog && !dialog.open) {
            dialog.showModal();
        }

        return () => {
            if (dialog?.open) {
                dialog.close();
            }
        };
    }, []);

    const handleToggle = (id) => {
        if (isFetching || isError) {
            return;
        }

        setSelected((previous) => {
            const next = new Set(previous);

            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }

            return next;
        });
    };

    const handleApply = () => {
        if (
            isPending ||
            isFetching ||
            isError
        ) {
            return;
        }

        onApply(validSelectedIds);
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
            className="
                fixed inset-0 m-auto
                max-h-[90dvh]
                w-[calc(100%_-_2rem)]
                max-w-lg overflow-y-auto
                rounded-xl border border-zinc-800
                bg-zinc-950 p-0 text-zinc-100
                backdrop:bg-black/70
            "
        >
            <div className="space-y-4 p-5">
                <header className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                        <h2
                            id={titleId}
                            className="text-lg font-semibold"
                        >
                            Select attachments
                        </h2>

                        <p className="text-xs text-zinc-500">
                            Choose existing files from this task.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close attachment picker"
                        className="rounded-md p-2 text-zinc-500 hover:bg-zinc-800"
                    >
                        <X className="size-4" />
                    </button>
                </header>

                <div className="relative">
                    <Search className="absolute top-2.5 left-3 size-4 text-zinc-500" />

                    <input
                        type="search"
                        value={search}
                        onChange={(event) =>
                            setSearch(event.target.value)
                        }
                        placeholder="Search attachments..."
                        aria-label="Search attachments"
                        className="
                            w-full rounded-lg border
                            border-zinc-800 bg-zinc-900
                            py-2 pr-3 pl-9 text-sm
                            outline-none focus:border-zinc-600
                        "
                    />
                </div>

                {isPending ? (
                    <div className="flex justify-center py-10">
                        <LoaderCircle className="size-5 animate-spin text-zinc-500" />
                    </div>
                ) : isError ? (
                    <div role="alert" className="space-y-3 py-8 text-center">
                        <AlertCircle className="mx-auto size-6 text-red-400" />

                        <p className="text-sm text-zinc-400">
                            Unable to load attachments.
                        </p>

                        <button
                            type="button"
                            disabled={isFetching}
                            onClick={() => refetch()}
                            className="text-sm text-zinc-300 underline"
                        >
                            Try again
                        </button>
                    </div>
                ) : visibleAttachments.length === 0 ? (
                    <div className="space-y-2 py-10 text-center">
                        <Paperclip className="mx-auto size-6 text-zinc-500" />

                        <p className="text-sm text-zinc-500">
                            {search.trim()
                                ? "No matching attachments."
                                : "Upload files to this task first."}
                        </p>
                    </div>
                ) : (
                    <div className="max-h-80 divide-y divide-zinc-800 overflow-y-auto">
                        {visibleAttachments.map(
                            (attachment) => {
                                const id =
                                    getAttachmentId(attachment)
                                        .toLowerCase();

                                return (
                                    <label
                                        key={id}
                                        className="
                                            flex cursor-pointer
                                            items-center gap-3
                                            rounded-md p-3
                                            hover:bg-zinc-900
                                        "
                                    >
                                        <input
                                            type="checkbox"
                                            checked={selected.has(id)}
                                            disabled={isFetching}
                                            onChange={() =>
                                                handleToggle(id)
                                            }
                                            className="size-4 shrink-0 accent-zinc-200"
                                        />

                                        <AttachmentThumbnail
                                            attachment={attachment}
                                        />

                                        <div className="min-w-0 flex-1">
                                            <p className="wrap-anywhere text-sm text-zinc-200">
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
                                    </label>
                                );
                            },
                        )}
                    </div>
                )}

                {!isPending &&
                    !isFetching &&
                    !isError &&
                    unavailableCount > 0 && (
                        <p className="text-xs text-amber-400">
                            {unavailableCount} unavailable
                            attachment(s) will be removed
                            when you apply this selection.
                        </p>
                    )}

                <footer className="flex flex-wrap items-center gap-2 border-t border-zinc-800 pt-4">
                    <span className="mr-auto text-xs text-zinc-500">
                        {selected.size} selected
                    </span>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border border-zinc-800 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        disabled={
                            isPending ||
                            isFetching ||
                            isError
                        }
                        onClick={handleApply}
                        className="
                            rounded-lg bg-zinc-200
                            px-3 py-2 text-sm font-medium
                            text-zinc-950 hover:bg-white
                            disabled:opacity-40
                        "
                    >
                        Apply selection
                    </button>
                </footer>
            </div>
        </dialog>
    );
}
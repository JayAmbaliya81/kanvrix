import {
    useId,
    useRef,
    useState,
} from "react";

import {
    CloudUpload,
} from "lucide-react";

import { clsx } from "clsx";

import {
    ATTACHMENT_ACCEPT,
    ATTACHMENT_MAX_FILES,
} from "@/constants/attachment";

export default function AttachmentDropzone({
    onFilesSelected,
    selectedCount = 0,
    disabled = false,
}) {
    const inputRef = useRef(null);
    const dragDepth = useRef(0);
    const descriptionId = useId();

    const [isDragging, setIsDragging] =
        useState(false);

    const remaining =
        ATTACHMENT_MAX_FILES - selectedCount;

    const isFull = remaining <= 0;

    const isDisabled =
        disabled || isFull;

    const handleInputChange = (event) => {
        const files = Array.from(
            event.target.files ?? [],
        );

        // Allow selecting the same file again
        // after removing it.
        event.target.value = "";

        if (
            isDisabled ||
            files.length === 0
        ) {
            return;
        }

        onFilesSelected(files);
    };

    const handleDragEnter = (event) => {
        event.preventDefault();
        event.stopPropagation();

        if (isDisabled) {
            return;
        }

        dragDepth.current += 1;

        setIsDragging(true);
    };

    const handleDragOver = (event) => {
        event.preventDefault();
        event.stopPropagation();

        event.dataTransfer.dropEffect =
            isDisabled ? "none" : "copy";
    };

    const handleDragLeave = (event) => {
        event.preventDefault();
        event.stopPropagation();

        dragDepth.current = Math.max(
            0,
            dragDepth.current - 1,
        );

        if (dragDepth.current === 0) {
            setIsDragging(false);
        }
    };

    const handleDrop = (event) => {
        event.preventDefault();
        event.stopPropagation();

        dragDepth.current = 0;
        setIsDragging(false);

        if (isDisabled) {
            return;
        }

        const files = Array.from(
            event.dataTransfer.files ?? [],
        );

        if (files.length > 0) {
            onFilesSelected(files);
        }
    };

    return (
        <div
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={clsx(
                "rounded-xl border border-dashed",
                "transition-colors",

                isDragging && !isDisabled
                    ? "border-blue-500 bg-blue-500/5"
                    : "border-zinc-700 bg-zinc-900/50",

                isDisabled && "opacity-50",
            )}
        >
            <input
                ref={inputRef}
                type="file"
                multiple
                accept={ATTACHMENT_ACCEPT}
                disabled={isDisabled}
                onChange={handleInputChange}
                className="hidden"
            />

            <button
                type="button"
                disabled={isDisabled}
                aria-describedby={descriptionId}
                onClick={() =>
                    inputRef.current?.click()
                }
                className="
                    flex w-full flex-col
                    items-center gap-3
                    rounded-xl px-4 py-8
                    text-center
                    focus-visible:outline-2
                    focus-visible:outline-zinc-500
                    disabled:cursor-not-allowed
                "
            >
                <div
                    className={clsx(
                        "flex size-12 items-center",
                        "justify-center rounded-xl",
                        "border border-zinc-800",
                        "bg-zinc-900",

                        isDragging
                            ? "text-blue-400"
                            : "text-zinc-400",
                    )}
                >
                    <CloudUpload className="size-6" />
                </div>

                <div className="space-y-1">
                    <p className="text-sm font-medium text-zinc-200">
                        {isFull
                            ? "File limit reached"
                            : isDragging
                                ? "Drop files here"
                                : "Drag and drop files here"}
                    </p>

                    {!isFull && (
                        <p className="text-xs text-zinc-500">
                            or click to browse
                        </p>
                    )}
                </div>

                <div
                    id={descriptionId}
                    className="space-y-1 text-xs text-zinc-500"
                >
                    <p>
                        Up to 3 files · 5 MB per file
                    </p>

                    <p>
                        Images, videos, audio, documents,
                        text and supported archives
                    </p>

                    {!isFull && (
                        <p className="text-zinc-400">
                            {remaining} file
                            {remaining !== 1 ? "s" : ""}
                            {" "}remaining
                        </p>
                    )}
                </div>
            </button>
        </div>
    );
}
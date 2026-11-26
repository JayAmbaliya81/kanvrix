import {
    File,
    FileText,
    FileArchive,
    Image,
    Music,
    Video,
    X,
} from "lucide-react";

import {
    ATTACHMENT_MAX_FILES,
} from "@/constants/attachment";

import {
    formatAttachmentSize,
} from "@/utils/attachment";

function LocalFileIcon({ mimeType = "" }) {
    const className = "size-5";

    if (mimeType.startsWith("image/")) {
        return <Image className={className} />;
    }

    if (mimeType.startsWith("video/")) {
        return <Video className={className} />;
    }

    if (mimeType.startsWith("audio/")) {
        return <Music className={className} />;
    }

    if (
        mimeType.includes("zip") ||
        mimeType.includes("rar") ||
        mimeType.includes("7z")
    ) {
        return <FileArchive className={className} />;
    }

    if (
        mimeType.startsWith("text/") ||
        mimeType === "application/pdf" ||
        mimeType.includes("word") ||
        mimeType.includes("excel") ||
        mimeType.includes("spreadsheet") ||
        mimeType.includes("powerpoint") ||
        mimeType.includes("presentation")
    ) {
        return <FileText className={className} />;
    }

    return <File className={className} />;
}
function SelectedAttachmentItem({
    file,
    onRemove,
    disabled,
}) {


    return (
        <div className="flex min-w-0 items-center gap-3 py-3">
            <div className="
                flex size-10 shrink-0
                items-center justify-center
                rounded-lg border border-zinc-800
                bg-zinc-900 text-zinc-400
            ">
<LocalFileIcon mimeType={file.type} />
            </div>

            <div className="min-w-0 flex-1 space-y-1">
                <p
                    title={file.name}
                    className="
                        wrap-anywhere text-sm
                        font-medium text-zinc-200
                    "
                >
                    {file.name}
                </p>

                <p className="text-xs tabular-nums text-zinc-500">
                    {formatAttachmentSize(
                        file.size,
                    )}
                </p>
            </div>

            <button
                type="button"
                disabled={disabled}
                onClick={onRemove}
                aria-label={`Remove ${file.name}`}
                title="Remove file"
                className="
                    shrink-0 rounded-md p-2
                    text-zinc-500
                    hover:bg-zinc-800
                    hover:text-zinc-200
                    disabled:opacity-40
                "
            >
                <X className="size-4" />
            </button>
        </div>
    );
}

export default function SelectedAttachmentList({
    files = [],
    onRemove,
    onClear,
    disabled = false,
}) {
    const totalSize = files.reduce(
        (total, file) =>
            total + file.size,
        0,
    );

    if (files.length === 0) {
        return null;
    }

    return (
        <section className="space-y-3">
            <header className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <h3 className="text-sm font-medium text-zinc-300">
                        Selected files
                    </h3>

                    <span className="text-xs tabular-nums text-zinc-500">
                        {files.length} / {ATTACHMENT_MAX_FILES}
                    </span>
                </div>

                <button
                    type="button"
                    disabled={disabled}
                    onClick={onClear}
                    className="
                        text-xs text-zinc-500
                        hover:text-zinc-200
                        disabled:opacity-40
                    "
                >
                    Clear all
                </button>
            </header>

            <div className="divide-y divide-zinc-800 rounded-lg border border-zinc-800 px-3">
                {files.map((file, index) => (
                    <SelectedAttachmentItem
                        key={`${file.name}:${file.size}:${file.lastModified}:${index}`}
                        file={file}
                        disabled={disabled}
                        onRemove={() =>
                            onRemove(index)
                        }
                    />
                ))}
            </div>

            <div className="flex items-center justify-between text-xs text-zinc-500">
                <span>Total size</span>

                <span className="font-medium tabular-nums text-zinc-300">
                    {formatAttachmentSize(
                        totalSize,
                    )}
                </span>
            </div>
        </section>
    );
}
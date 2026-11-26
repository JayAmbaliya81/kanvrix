import {
    CloudUpload,
    LoaderCircle,
} from "lucide-react";

export default function UploadProgress({
    progress = null,
}) {
    const hasProgress =
        typeof progress === "number" &&
        Number.isFinite(progress);

    const percentage = hasProgress
        ? Math.max(
            0,
            Math.min(
                100,
                Math.round(progress),
            ),
        )
        : 0;

    const isProcessing =
        hasProgress &&
        percentage === 100;

    const isIndeterminate =
        !hasProgress ||
        isProcessing;

    return (
        <section
            aria-live="polite"
            className="
                space-y-3 rounded-lg
                border border-zinc-800
                bg-zinc-900/50 p-4
            "
        >
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    {isProcessing ? (
                        <LoaderCircle className="size-4 animate-spin text-zinc-400" />
                    ) : (
                        <CloudUpload className="size-4 text-zinc-400" />
                    )}

                    <p className="text-sm font-medium text-zinc-300">
                        {isProcessing
                            ? "Processing attachments..."
                            : "Uploading attachments..."}
                    </p>
                </div>

                {hasProgress && !isProcessing && (
                    <span className="text-xs tabular-nums text-zinc-400">
                        {percentage}%
                    </span>
                )}
            </div>

            <progress
                aria-label={
                    isProcessing
                        ? "Server processing"
                        : "Attachment upload progress"
                }
                max={100}
                value={
                    isIndeterminate
                        ? undefined
                        : percentage
                }
                className="
                    h-2 w-full overflow-hidden
                    rounded-full bg-zinc-800
                    accent-zinc-300
                "
            />

            <p className="text-xs leading-relaxed text-zinc-500">
                {isProcessing
                    ? "Files have been transmitted. Waiting for storage and database processing to finish."
                    : "Please keep this page open until the upload finishes."}
            </p>
        </section>
    );
}
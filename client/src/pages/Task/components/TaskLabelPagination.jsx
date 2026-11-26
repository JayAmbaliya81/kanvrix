import {
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

export default function TaskLabelPagination({
    page = 1,
    limit = 20,
    totalDocs = 0,
    onPageChange,
    isFetching = false,
    disabled = false,
}) {
    const totalPages = Math.max(
        1,
        Math.ceil(totalDocs / limit),
    );

    const isDisabled =
        disabled || isFetching;

    return (
        <div className="flex items-center justify-between gap-3">
            <span
                aria-live="polite"
                className="text-xs text-zinc-500"
            >
                {isFetching
                    ? "Loading..."
                    : `${totalDocs} labels`}
            </span>

            <div className="flex items-center gap-2">
                <button
                    type="button"
                    aria-label="Previous page"
                    disabled={
                        isDisabled ||
                        page <= 1
                    }
                    onClick={() =>
                        onPageChange(page - 1)
                    }
                    className="
                        rounded-md border border-zinc-800
                        p-1.5 text-zinc-400
                        hover:bg-zinc-800
                        disabled:opacity-30
                    "
                >
                    <ChevronLeft className="size-4" />
                </button>

                <span className="text-xs tabular-nums text-zinc-400">
                    {page} / {totalPages}
                </span>

                <button
                    type="button"
                    aria-label="Next page"
                    disabled={
                        isDisabled ||
                        page >= totalPages
                    }
                    onClick={() =>
                        onPageChange(page + 1)
                    }
                    className="
                        rounded-md border border-zinc-800
                        p-1.5 text-zinc-400
                        hover:bg-zinc-800
                        disabled:opacity-30
                    "
                >
                    <ChevronRight className="size-4" />
                </button>
            </div>
        </div>
    );
}
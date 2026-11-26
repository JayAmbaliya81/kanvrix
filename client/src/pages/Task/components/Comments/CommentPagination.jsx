import {
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

export default function CommentPagination({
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

    const start =
        totalDocs > 0
            ? Math.min(
                (page - 1) * limit + 1,
                totalDocs,
            )
            : 0;

    const end = Math.min(
        page * limit,
        totalDocs,
    );

    const isDisabled =
        disabled || isFetching;

    if (!totalDocs && page === 1) {
        return null;
    }

    return (
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 pt-4">
            <p
                aria-live="polite"
                className="text-xs text-zinc-500"
            >
                {isFetching
                    ? "Loading comments..."
                    : `Showing ${start}–${end} of ${totalDocs} comments`}
            </p>

            <div className="flex items-center gap-2">
                <button
                    type="button"
                    aria-label="Previous comment page"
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

                <span className="min-w-12 text-center text-xs tabular-nums text-zinc-400">
                    {page} / {totalPages}
                </span>

                <button
                    type="button"
                    aria-label="Next comment page"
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
        </footer>
    );
}
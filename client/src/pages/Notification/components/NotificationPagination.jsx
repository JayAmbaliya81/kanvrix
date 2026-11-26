import {
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

import {
    NOTIFICATION_PAGE_SIZE_OPTIONS,
} from "@/constants/notification";

import {
    getNotificationPagination,
} from "@/utils/notification";

const BUTTON_CLASS = `
    inline-flex size-8 items-center
    justify-center rounded-md
    border border-zinc-800
    text-zinc-400 hover:bg-zinc-800
    hover:text-zinc-200
    disabled:cursor-not-allowed
    disabled:opacity-30
`;

export default function NotificationPagination({
    data,
    onPageChange,
    onLimitChange,
    isFetching = false,
    disabled = false,
}) {
    const {
        totalDocs,
        page,
        limit,
        totalPages,
        start,
        end,
        hasNextPage,
        hasPrevPage,
    } = getNotificationPagination(data);

    const controlsDisabled =
        disabled || isFetching;

    if (totalDocs === 0) {
        return null;
    }

    return (
        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-800 pt-4">
            <p className="text-xs text-zinc-500">
                Showing{" "}

                <span className="tabular-nums text-zinc-300">
                    {start}–{end}
                </span>

                {" "}of{" "}

                <span className="tabular-nums text-zinc-300">
                    {totalDocs}
                </span>

                {" "}notifications
            </p>

            <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2">
                    <span className="text-xs text-zinc-500">
                        Per page
                    </span>

                    <select
                        value={limit}
                        disabled={controlsDisabled}
                        onChange={(event) =>
                            onLimitChange(
                                Number(
                                    event.target.value,
                                ),
                            )
                        }
                        className="
                            rounded-md border
                            border-zinc-800 bg-zinc-900
                            px-2 py-1.5 text-xs
                            text-zinc-300 scheme-dark
                            disabled:opacity-40
                        "
                    >
                        {NOTIFICATION_PAGE_SIZE_OPTIONS.map(
                            (size) => (
                                <option
                                    key={size}
                                    value={size}
                                >
                                    {size}
                                </option>
                            ),
                        )}
                    </select>
                </label>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        aria-label="Previous page"
                        disabled={
                            controlsDisabled ||
                            !hasPrevPage
                        }
                        onClick={() =>
                            onPageChange(page - 1)
                        }
                        className={BUTTON_CLASS}
                    >
                        <ChevronLeft className="size-4" />
                    </button>

                    <span className="min-w-12 text-center text-xs tabular-nums text-zinc-400">
                        {page} / {totalPages}
                    </span>

                    <button
                        type="button"
                        aria-label="Next page"
                        disabled={
                            controlsDisabled ||
                            !hasNextPage
                        }
                        onClick={() =>
                            onPageChange(page + 1)
                        }
                        className={BUTTON_CLASS}
                    >
                        <ChevronRight className="size-4" />
                    </button>
                </div>
            </div>
        </footer>
    );
}
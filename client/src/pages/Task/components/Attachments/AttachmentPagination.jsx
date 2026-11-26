import {
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

import {
    ATTACHMENT_PAGE_SIZE_OPTIONS,
} from "@/constants/attachment";

import {
    getAttachmentPagination,
} from "@/utils/attachment";

const navigationButtonClass = `
    inline-flex size-8 items-center
    justify-center rounded-md
    border border-zinc-800
    text-zinc-400
    hover:bg-zinc-800
    hover:text-zinc-200
    disabled:cursor-not-allowed
    disabled:opacity-40
`;

export default function AttachmentPagination({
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
        hasNextPage,
        hasPrevPage,
        start,
        end,
    } = getAttachmentPagination(data);

    const controlsDisabled =
        disabled || isFetching;

    if (totalDocs === 0) {
        return null;
    }

    return (
        <footer
            aria-label="Attachment pagination"
            className="
                flex flex-wrap items-center
                justify-between gap-3
                border-t border-zinc-800 pt-4
            "
        >
            <div className="flex flex-wrap items-center gap-3">
                <p className="text-xs tabular-nums text-zinc-500">
                    Showing {start}–{end} of {totalDocs}
                </p>

                <label className="flex items-center gap-2 text-xs text-zinc-500">
                    Per page

                    <select
                        value={limit}
                        disabled={controlsDisabled}
                        onChange={(event) =>
                            onLimitChange(
                                Number(event.target.value),
                            )
                        }
                        className="
                            h-8 rounded-md border
                            border-zinc-800 bg-zinc-900
                            px-2 text-xs text-zinc-300
                            outline-none
                            focus:border-zinc-600
                            disabled:opacity-50
                        "
                    >
                        {ATTACHMENT_PAGE_SIZE_OPTIONS.map(
                            (option) => (
                                <option
                                    key={option}
                                    value={option}
                                >
                                    {option}
                                </option>
                            ),
                        )}
                    </select>
                </label>
            </div>

            <div className="flex items-center gap-2">
                <button
                    type="button"
                    aria-label="Previous attachment page"
                    disabled={
                        controlsDisabled ||
                        !hasPrevPage
                    }
                    onClick={() =>
                        onPageChange(page - 1)
                    }
                    className={
                        navigationButtonClass
                    }
                >
                    <ChevronLeft className="size-4" />
                </button>

                <span className="min-w-12 text-center text-xs tabular-nums text-zinc-400">
                    {page} / {totalPages}
                </span>

                <button
                    type="button"
                    aria-label="Next attachment page"
                    disabled={
                        controlsDisabled ||
                        !hasNextPage
                    }
                    onClick={() =>
                        onPageChange(page + 1)
                    }
                    className={
                        navigationButtonClass
                    }
                >
                    <ChevronRight className="size-4" />
                </button>
            </div>
        </footer>
    );
}
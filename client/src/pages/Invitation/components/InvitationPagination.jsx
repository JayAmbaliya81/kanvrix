import {
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
} from "lucide-react";

import {
    INVITATION_PAGE_SIZE_OPTIONS,
} from "@/constants/invitation";

import {
    getInvitationPagination,
} from "@/utils/invitation";

function PaginationButton({
    label,
    icon: Icon,
    disabled,
    onClick,
}) {
    return (
        <button
            type="button"
            title={label}
            aria-label={label}
            disabled={disabled}
            onClick={onClick}
            className="
                flex size-8 items-center
                justify-center rounded-md
                border border-zinc-800
                text-zinc-400
                hover:bg-zinc-800
                hover:text-zinc-100
                disabled:cursor-not-allowed
                disabled:opacity-30
            "
        >
            <Icon className="size-4" />
        </button>
    );
}

export default function InvitationPagination({
    data,
    filters,
    onChange,
    disabled = false,
}) {
    const {
        totalDocs,
        page,
        totalPages,
        start,
        end,
        hasNextPage,
        hasPrevPage,
    } = getInvitationPagination(data);

    const handlePageChange = (nextPage) => {
        if (
            disabled ||
            nextPage < 1 ||
            nextPage > totalPages
        ) {
            return;
        }

        onChange({
            ...filters,
            page: nextPage,
        });
    };

    const handleLimitChange = (event) => {
        onChange({
            ...filters,
            limit: Number(
                event.target.value,
            ),
            page: 1,
        });
    };

    return (
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-800 px-4 py-3">
            <p className="text-xs tabular-nums text-zinc-500">
                Showing {start}–{end} of{" "}
                {totalDocs} invitations
            </p>

            <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                    <label
                        htmlFor="invitation-page-size"
                        className="text-xs text-zinc-500"
                    >
                        Rows
                    </label>

                    <select
                        id="invitation-page-size"
                        value={filters.limit}
                        disabled={disabled}
                        onChange={handleLimitChange}
                        className="h-8 rounded-md border border-zinc-800 bg-zinc-950 px-2 text-xs text-zinc-300 disabled:opacity-50"
                    >
                        {INVITATION_PAGE_SIZE_OPTIONS.map(
                            (limit) => (
                                <option
                                    key={limit}
                                    value={limit}
                                >
                                    {limit}
                                </option>
                            ),
                        )}
                    </select>
                </div>

                <span className="text-xs tabular-nums text-zinc-400">
                    Page {page} of {totalPages}
                </span>

                <div className="flex items-center gap-1">
                    <PaginationButton
                        label="First page"
                        icon={ChevronsLeft}
                        disabled={
                            disabled ||
                            !hasPrevPage
                        }
                        onClick={() =>
                            handlePageChange(1)
                        }
                    />

                    <PaginationButton
                        label="Previous page"
                        icon={ChevronLeft}
                        disabled={
                            disabled ||
                            !hasPrevPage
                        }
                        onClick={() =>
                            handlePageChange(
                                page - 1,
                            )
                        }
                    />

                    <PaginationButton
                        label="Next page"
                        icon={ChevronRight}
                        disabled={
                            disabled ||
                            !hasNextPage
                        }
                        onClick={() =>
                            handlePageChange(
                                page + 1,
                            )
                        }
                    />

                    <PaginationButton
                        label="Last page"
                        icon={ChevronsRight}
                        disabled={
                            disabled ||
                            !hasNextPage
                        }
                        onClick={() =>
                            handlePageChange(
                                totalPages,
                            )
                        }
                    />
                </div>
            </div>
        </div>
    );
}
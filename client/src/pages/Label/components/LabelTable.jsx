import {
    ChevronLeft,
    ChevronRight,
    Pencil,
    Trash2,
    Tags,
} from "lucide-react";

import {
    LABEL_PAGE_SIZE_OPTIONS,
} from "@/constants/label";

import LabelBadge from "./LabelBadge";

const dateFormatter = new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
});

function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? "—"
        : dateFormatter.format(date);
}

export default function LabelTable({
    data,
    filters,
    onChange,
    canManage = false,
    isFetching = false,
    isPlaceholderData = false,
    onView,
    onEdit,
    onDelete,
}) {
    const labels = data?.docs ?? [];

    const totalDocs = data?.totalDocs ?? 0;

    const page = data?.page ?? filters.page;

    const limit = data?.limit ?? filters.limit;

    const totalPages = Math.max(
        1,
        Math.ceil(totalDocs / limit),
    );

    const firstItem = labels.length
        ? (page - 1) * limit + 1
        : 0;

    const lastItem = labels.length
        ? Math.min(
            (page - 1) * limit + labels.length,
            totalDocs,
        )
        : 0;

    const disabled =
        isFetching || isPlaceholderData;

    const showActions = Boolean(
        canManage && (onEdit || onDelete),
    );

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

    const handlePageSizeChange = (event) => {
        onChange({
            ...filters,
            limit: Number(event.target.value),
            page: 1,
        });
    };

    return (
        <div
            aria-busy={isFetching}
            className="
                overflow-hidden rounded-xl
                border border-zinc-800
            "
        >
            <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] text-left">
                    <thead className="border-b border-zinc-800 bg-zinc-900/60">
                        <tr className="text-xs font-medium text-zinc-500">
                            <th
                                scope="col"
                                className="px-4 py-3"
                            >
                                Name
                            </th>

                            <th
                                scope="col"
                                className="px-4 py-3"
                            >
                                Description
                            </th>

                            <th
                                scope="col"
                                className="px-4 py-3"
                            >
                                Color
                            </th>

                            <th
                                scope="col"
                                className="px-4 py-3"
                            >
                                Created
                            </th>

                            {showActions && (
                                <th
                                    scope="col"
                                    className="px-4 py-3 text-right"
                                >
                                    Actions
                                </th>
                            )}
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-zinc-800">
                        {labels.map((label) => (
                            <tr
                                key={label._id}
                                className="
                                    transition-colors
                                    hover:bg-zinc-900/40
                                "
                            >
                                <td className="max-w-48 px-4 py-4">
                                    {canManage && onView ? (
                                        <button
                                            type="button"
                                            disabled={disabled}
                                            onClick={() =>
                                                onView(label)
                                            }
                                            className="
                                                max-w-full text-left
                                                hover:opacity-80
                                                disabled:opacity-50
                                            "
                                        >
                                            <LabelBadge
                                                name={label.name}
                                                color={label.color}
                                                size="md"
                                            />
                                        </button>
                                    ) : (
                                        <LabelBadge
                                            name={label.name}
                                            color={label.color}
                                            size="md"
                                        />
                                    )}
                                </td>

                                <td className="max-w-80 px-4 py-4">
                                    <p className="whitespace-pre-wrap break-words text-sm text-zinc-400">
                                        {label.description || "—"}
                                    </p>
                                </td>

                                <td className="px-4 py-4">
                                    <span className="font-mono text-xs text-zinc-500">
                                        {label.color}
                                    </span>
                                </td>

                                <td className="whitespace-nowrap px-4 py-4 text-xs text-zinc-500">
                                    {formatDate(label.createdAt)}
                                </td>

                                {showActions && (
                                    <td className="px-4 py-4">
                                        <div className="flex items-center justify-end gap-1">
                                            {onEdit && (
                                                <button
                                                    type="button"
                                                    title="Edit label"
                                                    aria-label={`Edit ${label.name}`}
                                                    disabled={disabled}
                                                    onClick={() =>
                                                        onEdit(label)
                                                    }
                                                    className="
                                                        rounded-md p-2
                                                        text-zinc-500
                                                        hover:bg-zinc-800
                                                        hover:text-zinc-100
                                                        disabled:opacity-50
                                                    "
                                                >
                                                    <Pencil className="size-4" />
                                                </button>
                                            )}

                                            {onDelete && (
                                                <button
                                                    type="button"
                                                    title="Delete label"
                                                    aria-label={`Delete ${label.name}`}
                                                    disabled={disabled}
                                                    onClick={() =>
                                                        onDelete(label)
                                                    }
                                                    className="
                                                        rounded-md p-2
                                                        text-zinc-500
                                                        hover:bg-red-500/10
                                                        hover:text-red-400
                                                        disabled:opacity-50
                                                    "
                                                >
                                                    <Trash2 className="size-4" />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                )}
                            </tr>
                        ))}

                        {!labels.length && (
                            <tr>
                                <td
                                    colSpan={showActions ? 5 : 4}
                                    className="px-4 py-16"
                                >
                                    <div className="flex flex-col items-center gap-3 text-center">
                                        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-3">
                                            <Tags className="size-6 text-zinc-500" />
                                        </div>

                                        <h3 className="text-sm font-medium text-zinc-200">
                                            {filters.query
                                                ? "No matching labels"
                                                : "No labels yet"}
                                        </h3>

                                        <p className="max-w-xs text-sm text-zinc-500">
                                            {filters.query
                                                ? "Try a different search term."
                                                : "Labels help categorize tasks within this project."}
                                        </p>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-800 px-4 py-3">
                <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs text-zinc-500">
                        {isPlaceholderData
                            ? "Loading labels..."
                            : `Showing ${firstItem}–${lastItem} of ${totalDocs}`}
                    </span>

                    <select
                        aria-label="Labels per page"
                        value={filters.limit}
                        disabled={disabled}
                        onChange={handlePageSizeChange}
                        className="
                            rounded-md border
                            border-zinc-800 bg-zinc-900
                            px-2 py-1.5 text-xs
                            text-zinc-400 outline-none
                            disabled:opacity-50
                        "
                    >
                        {LABEL_PAGE_SIZE_OPTIONS.map(
                            (size) => (
                                <option
                                    key={size}
                                    value={size}
                                >
                                    {size} per page
                                </option>
                            ),
                        )}
                    </select>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        aria-label="Previous page"
                        disabled={disabled || page <= 1}
                        onClick={() =>
                            handlePageChange(page - 1)
                        }
                        className="
                            rounded-md border
                            border-zinc-800 p-1.5
                            text-zinc-400 hover:bg-zinc-800
                            disabled:cursor-not-allowed
                            disabled:opacity-30
                        "
                    >
                        <ChevronLeft className="size-4" />
                    </button>

                    <span className="text-xs text-zinc-400">
                        {page} / {totalPages}
                    </span>

                    <button
                        type="button"
                        aria-label="Next page"
                        disabled={
                            disabled ||
                            page >= totalPages
                        }
                        onClick={() =>
                            handlePageChange(page + 1)
                        }
                        className="
                            rounded-md border
                            border-zinc-800 p-1.5
                            text-zinc-400 hover:bg-zinc-800
                            disabled:cursor-not-allowed
                            disabled:opacity-30
                        "
                    >
                        <ChevronRight className="size-4" />
                    </button>
                </div>
            </footer>
        </div>
    );
}
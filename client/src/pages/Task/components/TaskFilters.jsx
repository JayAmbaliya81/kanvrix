import { useState } from "react";

import {
    Search,
    RotateCcw,
    SlidersHorizontal,
    ArrowDownWideNarrow,
    ArrowUpNarrowWide,
} from "lucide-react";

import {
    TASK_STATUS_OPTIONS,
    TASK_PRIORITY_OPTIONS,
    TASK_SORT_OPTIONS,
    TASK_DEFAULT_FILTERS,
} from "@/constants/task";

const inputClassName = `
    h-10 w-full rounded-lg
    border border-zinc-800
    bg-zinc-900 px-3
    text-sm text-zinc-200
    outline-none
    placeholder:text-zinc-500
    focus:border-zinc-600
`;

export default function TaskFilters({
    filters,
    onChange,
}) {
    const [query, setQuery] = useState(filters.query);

    const [assigneeId, setAssigneeId] = useState(
        filters.assigneeId,
    );

    const [showAdvanced, setShowAdvanced] = useState(false);

    const [assigneeError, setAssigneeError] = useState("");

    const updateFilter = (name, value) => {
        onChange({
            ...filters,
            [name]: value,
            page: 1,
        });
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        const normalizedAssigneeId = assigneeId.trim();

        if (
            normalizedAssigneeId &&
            !/^[a-fA-F0-9]{24}$/.test(normalizedAssigneeId)
        ) {
            setAssigneeError("Enter a valid MongoDB ObjectId");

            setShowAdvanced(true);

            return;
        }

        setAssigneeError("");

        onChange({
            ...filters,
            query: query.trim(),
            assigneeId: normalizedAssigneeId,
            page: 1,
        });
    };

    const handleReset = () => {
        setQuery("");
        setAssigneeId("");
        setAssigneeError("");

        onChange({
            ...TASK_DEFAULT_FILTERS,
        });
    };

    const hasActiveFilters = Boolean(
        filters.query ||
        filters.status ||
        filters.priority ||
        filters.assigneeId ||
        filters.sortBy !== TASK_DEFAULT_FILTERS.sortBy ||
        filters.sortType !== TASK_DEFAULT_FILTERS.sortType
    );

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-3"
        >
            <div className="flex flex-wrap items-center gap-3">
                <div className="flex min-w-56 flex-1 items-center gap-2">
                    <div className="relative flex-1">
                        <Search
                            className="
                                absolute left-3 top-1/2
                                size-4 -translate-y-1/2
                                text-zinc-500
                            "
                        />

                        <input
                            type="search"
                            aria-label="Search tasks"
                            placeholder="Search tasks..."
                            value={query}
                            onChange={(event) =>
                                setQuery(event.target.value)
                            }
                            className={`${inputClassName} pl-9`}
                        />
                    </div>

                    <button
                        type="submit"
                        className="
                            h-10 rounded-lg border
                            border-zinc-800 px-3 text-sm
                            text-zinc-300 hover:bg-zinc-800
                        "
                    >
                        Search
                    </button>
                </div>

                <select
                    aria-label="Filter by status"
                    value={filters.status}
                    onChange={(event) =>
                        updateFilter(
                            "status",
                            event.target.value,
                        )
                    }
                    className={`${inputClassName} sm:w-40`}
                >
                    <option value="">All statuses</option>

                    {TASK_STATUS_OPTIONS.map((option) => (
                        <option
                            key={option.value}
                            value={option.value}
                        >
                            {option.label}
                        </option>
                    ))}
                </select>

                <select
                    aria-label="Filter by priority"
                    value={filters.priority}
                    onChange={(event) =>
                        updateFilter(
                            "priority",
                            event.target.value,
                        )
                    }
                    className={`${inputClassName} sm:w-40`}
                >
                    <option value="">All priorities</option>

                    {TASK_PRIORITY_OPTIONS.map((option) => (
                        <option
                            key={option.value}
                            value={option.value}
                        >
                            {option.label}
                        </option>
                    ))}
                </select>

                <button
                    type="button"
                    aria-expanded={showAdvanced}
                    onClick={() =>
                        setShowAdvanced((previous) => !previous)
                    }
                    className="
                        inline-flex h-10 items-center gap-2
                        rounded-lg border border-zinc-800
                        px-3 text-sm text-zinc-300
                        hover:bg-zinc-800
                    "
                >
                    <SlidersHorizontal className="size-4" />

                    Filters
                </button>

                {hasActiveFilters && (
                    <button
                        type="button"
                        onClick={handleReset}
                        className="
                            inline-flex h-10 items-center gap-2
                            px-2 text-sm text-zinc-400
                            hover:text-zinc-100
                        "
                    >
                        <RotateCcw className="size-4" />

                        Reset
                    </button>
                )}
            </div>

            {showAdvanced && (
                <div
                    className="
                        grid gap-4 rounded-lg border
                        border-zinc-800 bg-zinc-900/50
                        p-4 md:grid-cols-2
                    "
                >
                    <div className="space-y-2">
                        <label
                            htmlFor="task-assignee-filter"
                            className="text-sm text-zinc-400"
                        >
                            Assignee ID
                        </label>

                        <input
                            id="task-assignee-filter"
                            value={assigneeId}
                            placeholder="Enter user ObjectId"
                            aria-invalid={Boolean(assigneeError)}
                            onChange={(event) => {
                                setAssigneeId(event.target.value);
                                setAssigneeError("");
                            }}
                            className={inputClassName}
                        />

                        {assigneeError && (
                            <p className="text-xs text-red-400">
                                {assigneeError}
                            </p>
                        )}

                        <button
                            type="submit"
                            className="
                                text-sm text-zinc-300
                                hover:text-white
                            "
                        >
                            Apply filters
                        </button>
                    </div>

                    <div className="space-y-2">
                        <label
                            htmlFor="task-sort-field"
                            className="text-sm text-zinc-400"
                        >
                            Sort by
                        </label>

                        <div className="flex gap-2">
                            <select
                                id="task-sort-field"
                                value={filters.sortBy}
                                onChange={(event) =>
                                    updateFilter(
                                        "sortBy",
                                        event.target.value,
                                    )
                                }
                                className={inputClassName}
                            >
                                {TASK_SORT_OPTIONS.map((option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </option>
                                ))}
                            </select>

                            <button
                                type="button"
                                aria-label={
                                    filters.sortType === "asc"
                                        ? "Ascending, switch to descending"
                                        : "Descending, switch to ascending"
                                }
                                onClick={() =>
                                    updateFilter(
                                        "sortType",
                                        filters.sortType === "asc"
                                            ? "desc"
                                            : "asc",
                                    )
                                }
                                className="
                                    flex size-10 shrink-0
                                    items-center justify-center
                                    rounded-lg border border-zinc-800
                                    text-zinc-400 hover:bg-zinc-800
                                "
                            >
                                {filters.sortType === "asc" ? (
                                    <ArrowUpNarrowWide
                                        className="size-4"
                                    />
                                ) : (
                                    <ArrowDownWideNarrow
                                        className="size-4"
                                    />
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </form>
    );
}
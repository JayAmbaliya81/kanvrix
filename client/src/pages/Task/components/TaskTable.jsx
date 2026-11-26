import { useMemo } from "react";

import { Link } from "react-router-dom";

import {
    flexRender,
    getCoreRowModel,
    useReactTable,
} from "@tanstack/react-table";

import {
    ChevronLeft,
    ChevronRight,
    ArrowUpRight,
    UserRound,
    ArrowUp,
    ArrowDown,
} from "lucide-react";

import { clsx } from "clsx";

import ROUTES from "@/constants/routes";

import {
    TASK_PAGE_SIZE_OPTIONS,
    TASK_STATUS,
} from "@/constants/task";

import TaskLabels from "./TaskLabels";
import TaskCommentLink from "./TaskCommentLink";


import TaskStatusBadge from "./TaskStatusBadge";
import TaskPriorityBadge from "./TaskPriorityBadge";

const EMPTY_TASKS = [];

const dateFormatter = new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
});

function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return dateFormatter.format(date);
}

function AssigneeCell({ assignee, assigneeId }) {
    if (!assignee) {
        return (
            <span className="text-xs text-zinc-500">
                {assigneeId ? "Unknown user" : "Unassigned"}
            </span>
        );
    }

    return (
        <div className="flex items-center gap-2">
            {assignee.avatarUrl ? (
                <img
                    src={assignee.avatarUrl}
                    alt=""
                    loading="lazy"
                    className="size-7 rounded-full object-cover"
                />
            ) : (
                <div
                    className="
                        flex size-7 shrink-0 items-center
                        justify-center rounded-full
                        bg-zinc-800 text-zinc-400
                    "
                >
                    <UserRound className="size-3.5" />
                </div>
            )}

            <span
                title={assignee.email}
                className="max-w-36 truncate text-sm text-zinc-300"
            >
                {assignee.name || assignee.email || "Unknown user"}
            </span>
        </div>
    );
}

export default function TaskTable({
    data,
    filters,
    onChange,
    canManage = false,
    isFetching = false,
    isPlaceholderData = false,
    labelLookup,
}) {
    const tasks = data?.docs ?? EMPTY_TASKS;

    const columns = useMemo(
        () => [
            {
                accessorKey: "title",
                header: "Task",
                cell: ({ row }) => {
                    const task = row.original;

                    return (
                        <div className="min-w-48 max-w-80">
                            {canManage && !isPlaceholderData ? (
                                <Link
                                    to={ROUTES.task.details(task._id)}
                                    className="
                                        block truncate font-medium
                                        text-zinc-100 hover:underline
                                    "
                                >
                                    {task.title}
                                </Link>
                            ) : (
                                <p className="truncate font-medium text-zinc-100">
                                    {task.title}
                                </p>
                            )}

                            {task.description && (
                                <p className="mt-1 truncate text-xs text-zinc-500">
                                    {task.description}
                                </p>
                            )}
                            <TaskLabels
                                labels={row.original.labels}
                                labelLookup={labelLookup}
                                maxVisible={2}
                                className="mt-2"
                            />
                        </div>
                    );
                },
            },

            {
                accessorKey: "status",
                header: "Status",
                cell: ({ getValue }) => (
                    <TaskStatusBadge status={getValue()} />
                ),
            },

            {
                accessorKey: "priority",
                header: "Priority",
                cell: ({ getValue }) => (
                    <TaskPriorityBadge priority={getValue()} />
                ),
            },

            {
                id: "assignee",
                header: "Assignee",
                enableSorting: false,
                cell: ({ row }) => (
                    <AssigneeCell
                        assignee={row.original.assignee}
                        assigneeId={row.original.assigneeId}
                    />
                ),
            },

            {
                accessorKey: "dueDate",
                header: "Due date",
                cell: ({ row, getValue }) => {
                    const dueDate = getValue();

                    const isOverdue =
                        dueDate &&
                        row.original.status !== TASK_STATUS.DONE &&
                        new Date(dueDate).getTime() < Date.now();

                    return (
                        <span
                            className={clsx(
                                "whitespace-nowrap text-xs",
                                isOverdue
                                    ? "text-red-400"
                                    : "text-zinc-400",
                            )}
                        >
                            {formatDate(dueDate)}
                        </span>
                    );
                },
            },

            {
                id: "hours",
                header: "Hours",
                enableSorting: false,
                cell: ({ row }) => (
                    <span className="whitespace-nowrap text-xs text-zinc-400">
                        {row.original.spentHours ?? 0}
                        {" / "}
                        {row.original.estimatedHours ?? 0}h
                    </span>
                ),
            },
            {
                id: "comments",

                header: "Discussion",

                enableSorting: false,

                cell: ({ row }) => (
                    <TaskCommentLink
                        task={row.original}
                        disabled={
                            isFetching ||
                            isPlaceholderData
                        }
                    />
                ),
            },

            ...(canManage
                ? [
                    {
                        id: "actions",
                        header: "",
                        enableSorting: false,
                        cell: ({ row }) =>
                            !isPlaceholderData && (
                                <Link
                                    to={ROUTES.task.details(
                                        row.original._id,
                                    )}
                                    aria-label={`Open ${row.original.title}`}
                                    className="
                                        inline-flex rounded-md p-2
                                        text-zinc-500
                                        hover:bg-zinc-800
                                        hover:text-zinc-100
                                    "
                                >
                                    <ArrowUpRight className="size-4" />
                                </Link>
                            ),
                    },
                ]
                : []),
        ],
        [canManage, isPlaceholderData, labelLookup,isFetching],
    );

    const table = useReactTable({
        data: tasks,
        columns,

        getCoreRowModel: getCoreRowModel(),

        getRowId: (row) => row._id,

        manualPagination: true,
        manualSorting: true,
        manualFiltering: true,

        pageCount: data?.totalPages ?? 0,

        state: {
            pagination: {
                pageIndex: filters.page - 1,
                pageSize: filters.limit,
            },

            sorting: [
                {
                    id: filters.sortBy,
                    desc: filters.sortType === "desc",
                },
            ],
        },
    });

    const handleSort = (columnId) => {
        onChange({
            ...filters,
            sortBy: columnId,
            sortType:
                filters.sortBy === columnId &&
                    filters.sortType === "asc"
                    ? "desc"
                    : "asc",
            page: 1,
        });
    };

    const totalDocs = data?.totalDocs ?? 0;

    const firstItem = totalDocs
        ? (filters.page - 1) * filters.limit + 1
        : 0;

    const lastItem = Math.min(
        filters.page * filters.limit,
        totalDocs,
    );

    const paginationButtonClass = `
        flex size-8 items-center justify-center
        rounded-md border border-zinc-800
        text-zinc-400 hover:bg-zinc-800
        disabled:cursor-not-allowed disabled:opacity-30
    `;

    return (
        <div className="overflow-hidden rounded-xl border border-zinc-800">
            <div
                className={clsx(
                    "overflow-x-auto transition-opacity",
                    isPlaceholderData && "opacity-50",
                )}
                aria-busy={isFetching}
            >
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-zinc-800 bg-zinc-900/70">
                        {table.getHeaderGroups().map((group) => (
                            <tr key={group.id}>
                                {group.headers.map((header) => (
                                    <th
                                        key={header.id}
                                        className="
                                            whitespace-nowrap
                                            px-4 py-3 text-xs
                                            font-medium text-zinc-400
                                        "
                                    >
                                        {header.column.getCanSort() ? (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleSort(header.column.id)
                                                }
                                                className="flex items-center gap-1.5 hover:text-zinc-100"
                                            >
                                                {flexRender(
                                                    header.column.columnDef.header,
                                                    header.getContext(),
                                                )}

                                                {filters.sortBy === header.column.id &&
                                                    (filters.sortType === "asc" ? (
                                                        <ArrowUp className="size-3" />
                                                    ) : (
                                                        <ArrowDown className="size-3" />
                                                    ))}
                                            </button>
                                        ) : (
                                            flexRender(
                                                header.column.columnDef.header,
                                                header.getContext(),
                                            )
                                        )}
                                    </th>
                                ))}
                            </tr>
                        ))}
                    </thead>

                    <tbody className="divide-y divide-zinc-800">
                        {table.getRowModel().rows.map((row) => (
                            <tr
                                key={row.id}
                                className="hover:bg-zinc-900/50"
                            >
                                {row.getVisibleCells().map((cell) => (
                                    <td
                                        key={cell.id}
                                        className="px-4 py-3.5"
                                    >
                                        {flexRender(
                                            cell.column.columnDef.cell,
                                            cell.getContext(),
                                        )}
                                    </td>
                                ))}
                            </tr>
                        ))}

                        {!tasks.length && (
                            <tr>
                                <td
                                    colSpan={columns.length}
                                    className="px-4 py-16 text-center text-zinc-500"
                                >
                                    No tasks found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 px-4 py-3">
                <p className="text-xs text-zinc-500">
                    {isPlaceholderData
                        ? "Loading tasks..."
                        : `Showing ${firstItem}–${lastItem} of ${totalDocs} tasks`}
                </p>

                <div className="flex items-center gap-3">
                    <select
                        aria-label="Tasks per page"
                        value={filters.limit}
                        onChange={(event) =>
                            onChange({
                                ...filters,
                                limit: Number(event.target.value),
                                page: 1,
                            })
                        }
                        className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1.5 text-xs text-zinc-300"
                    >
                        {TASK_PAGE_SIZE_OPTIONS.map((size) => (
                            <option key={size} value={size}>
                                {size} / page
                            </option>
                        ))}
                    </select>

                    <button
                        type="button"
                        aria-label="Previous page"
                        disabled={isPlaceholderData || !data?.hasPrevPage}
                        onClick={() =>
                            onChange({
                                ...filters,
                                page: filters.page - 1,
                            })
                        }
                        className={paginationButtonClass}
                    >
                        <ChevronLeft className="size-4" />
                    </button>

                    <span className="text-xs text-zinc-400">
                        {filters.page} / {Math.max(data?.totalPages ?? 0, 1)}
                    </span>

                    <button
                        type="button"
                        aria-label="Next page"
                        disabled={isPlaceholderData || !data?.hasNextPage}
                        onClick={() =>
                            onChange({
                                ...filters,
                                page: filters.page + 1,
                            })
                        }
                        className={paginationButtonClass}
                    >
                        <ChevronRight className="size-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
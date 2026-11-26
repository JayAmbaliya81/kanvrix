import { useMemo } from "react";

import {
    useReactTable,
    getCoreRowModel,
    flexRender,
} from "@tanstack/react-table";

import {
    Mail,
    MailOpen,
    AlertCircle,
    LoaderCircle,
    RefreshCw,
    ArrowUpRight,
} from "lucide-react";

import {
    formatInvitationDate,
    getInvitationId,
} from "@/utils/invitation";

import InvitationRoleBadge from "./InvitationRoleBadge";
import InvitationStatusBadge from "./InvitationStatusBadge";
import InvitationPagination from "./InvitationPagination";

const EMPTY_ROWS = [];

function TableLoading() {
    return (
        <div
            role="status"
            className="flex min-h-60 items-center justify-center gap-2 text-sm text-zinc-500"
        >
            <LoaderCircle className="size-5 animate-spin" />

            Loading invitations...
        </div>
    );
}

function TableError({
    error,
    onRetry,
    isFetching,
}) {
    const message =
        error?.response?.data?.message ||
        error?.message ||
        "Unable to load invitations";

    return (
        <div
            role="alert"
            className="flex min-h-60 flex-col items-center justify-center px-4 text-center"
        >
            <AlertCircle className="size-8 text-red-400" />

            <h3 className="mt-3 text-sm font-medium text-zinc-200">
                Unable to load invitations
            </h3>

            <p className="mt-1 max-w-md text-xs text-zinc-500">
                {message}
            </p>

            <button
                type="button"
                disabled={isFetching}
                onClick={onRetry}
                className="mt-4 inline-flex items-center gap-2 rounded-lg border border-zinc-800 px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-900 disabled:opacity-50"
            >
                <RefreshCw className="size-3.5" />

                Try again
            </button>
        </div>
    );
}

function TableEmpty() {
    return (
        <div className="flex min-h-60 flex-col items-center justify-center px-4 text-center">
            <MailOpen className="size-9 text-zinc-600" />

            <h3 className="mt-3 text-sm font-medium text-zinc-200">
                No invitations found
            </h3>

            <p className="mt-1 max-w-sm text-xs text-zinc-500">
                There are no invitations matching
                the current filters.
            </p>
        </div>
    );
}

function IdCell({ value }) {
    const id = getInvitationId(value);

    if (!id) {
        return (
            <span className="text-zinc-600">
                —
            </span>
        );
    }

    return (
        <span
            title={id}
            className="font-mono text-xs text-zinc-500"
        >
            {id.slice(0, 8)}...
            {id.slice(-4)}
        </span>
    );
}

export default function InvitationTable({
    data,
    filters,
    onChange,
    onRetry,
    onView,
    showOrganization = false,
    isPending = false,
    isError = false,
    isFetching = false,
    isPlaceholderData = false,
    error,
}) {
    const rows = data?.docs ?? EMPTY_ROWS;

    const controlsDisabled =
        isFetching || isPlaceholderData;

    const columns = useMemo(() => {
        const result = [
            {
                accessorKey: "email",
                header: "Recipient",
                cell: ({ row }) => (
                    <div className="flex min-w-48 items-center gap-3">
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900">
                            <Mail className="size-4 text-zinc-500" />
                        </div>

                        <span className="break-all text-sm font-medium text-zinc-200">
                            {row.original.email}
                        </span>
                    </div>
                ),
            },
            {
                accessorKey: "role",
                header: "Role",
                cell: ({ getValue }) => (
                    <InvitationRoleBadge
                        role={getValue()}
                    />
                ),
            },
            {
                accessorKey: "status",
                header: "Status",
                cell: ({ row }) => (
                    <InvitationStatusBadge
                        invitation={row.original}
                    />
                ),
            },
        ];

        if (showOrganization) {
            result.push({
                accessorKey: "organizationId",
                header: "Organization",
                cell: ({ getValue }) => (
                    <IdCell value={getValue()} />
                ),
            });
        }

        result.push(
            {
                accessorKey: "workspaceId",
                header: "Workspace",
                cell: ({ getValue }) => (
                    <IdCell value={getValue()} />
                ),
            },
            {
                accessorKey: "teamId",
                header: "Team",
                cell: ({ getValue }) => (
                    <IdCell value={getValue()} />
                ),
            },
            {
                accessorKey: "createdAt",
                header: "Created",
                cell: ({ getValue }) => (
                    <span className="whitespace-nowrap text-xs text-zinc-400">
                        {formatInvitationDate(
                            getValue(),
                        )}
                    </span>
                ),
            },
            {
                accessorKey: "expiresAt",
                header: "Expires",
                cell: ({ getValue }) => (
                    <span className="whitespace-nowrap text-xs text-zinc-400">
                        {formatInvitationDate(
                            getValue(),
                        )}
                    </span>
                ),
            },
        );

        if (onView) {
            result.push({
                id: "actions",
                header: "Actions",
                cell: ({ row }) => (
                    <button
                        type="button"
                        disabled={controlsDisabled}
                        onClick={() =>
                            onView(row.original)
                        }
                        className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-zinc-800 disabled:opacity-50"
                    >
                        View

                        <ArrowUpRight className="size-3.5" />
                    </button>
                ),
            });
        }

        return result;
    }, [
        showOrganization,
        onView,
        controlsDisabled,
    ]);

    const table = useReactTable({
        data: rows,
        columns,

        getCoreRowModel:
            getCoreRowModel(),

        getRowId: (row) => row._id,

        manualPagination: true,
        manualSorting: true,
        manualFiltering: true,
    });

    return (
        <section
            aria-label="Invitation results"
            aria-busy={isFetching}
            className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950"
        >
            {isFetching && !isPending && (
                <div
                    role="status"
                    className="flex items-center gap-2 border-b border-zinc-800 px-4 py-2 text-xs text-zinc-500"
                >
                    <LoaderCircle className="size-3.5 animate-spin" />

                    Updating invitations...
                </div>
            )}

            {isPending ? (
                <TableLoading />
            ) : isError ? (
                <TableError
                    error={error}
                    onRetry={onRetry}
                    isFetching={isFetching}
                />
            ) : (
                <>
                    {rows.length === 0 ? (
                        <TableEmpty />
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="border-b border-zinc-800 bg-zinc-900/60">
                                    {table.getHeaderGroups().map(
                                        (group) => (
                                            <tr key={group.id}>
                                                {group.headers.map(
                                                    (header) => (
                                                        <th
                                                            key={header.id}
                                                            scope="col"
                                                            className="whitespace-nowrap px-4 py-3 text-xs font-medium text-zinc-500"
                                                        >
                                                            {!header.isPlaceholder &&
                                                                flexRender(
                                                                    header.column.columnDef.header,
                                                                    header.getContext(),
                                                                )}
                                                        </th>
                                                    ),
                                                )}
                                            </tr>
                                        ),
                                    )}
                                </thead>

                                <tbody className="divide-y divide-zinc-800">
                                    {table.getRowModel().rows.map(
                                        (row) => (
                                            <tr
                                                key={row.id}
                                                className="transition-colors hover:bg-zinc-900/50"
                                            >
                                                {row.getVisibleCells().map(
                                                    (cell) => (
                                                        <td
                                                            key={cell.id}
                                                            className="px-4 py-3"
                                                        >
                                                            {flexRender(
                                                                cell.column.columnDef.cell,
                                                                cell.getContext(),
                                                            )}
                                                        </td>
                                                    ),
                                                )}
                                            </tr>
                                        ),
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <InvitationPagination
                        data={data}
                        filters={filters}
                        onChange={onChange}
                        disabled={controlsDisabled}
                    />
                </>
            )}
        </section>
    );
}
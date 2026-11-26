import { useState } from "react";

import {
    Building2,
    Globe2,
    RefreshCw,
    ShieldAlert,
    LoaderCircle,
    AlertCircle,
    MailPlus,
} from "lucide-react";

import clsx from "clsx";

import {
    useCurrentUser,
} from "@/hooks/auth/useAuth";

import {
    useInvitations,
} from "@/hooks/invitation/useInvitation";

import {
    INVITATION_DEFAULT_FILTERS,
} from "@/constants/invitation";

import {
    canManageInvitations,
    canViewInvitation,
    getInvitationManagementScope,
} from "@/utils/invitationPermissions";

import {
    getInvitationPagination,
    getInvitationId,
} from "@/utils/invitation";

import InvitationFilters from "./components/InvitationFilters";
import InvitationTable from "./components/InvitationTable";
import InvitationDialogs from "./components/InvitationDialogs";

function PageMessage({
    icon: Icon,
    title,
    description,
    children,
}) {
    return (
        <div className="flex min-h-80 flex-col items-center justify-center px-6 text-center">
            <Icon className="size-9 text-zinc-500" />

            <h1 className="mt-4 text-lg font-semibold text-zinc-200">
                {title}
            </h1>

            <p className="mt-2 max-w-md text-sm text-zinc-500">
                {description}
            </p>

            {children}
        </div>
    );
}

function InvitationManagement({
    user,
    scope,
}) {
    const [filters, setFilters] =
        useState(() => ({
            ...INVITATION_DEFAULT_FILTERS,
            organizationId:
                scope.organizationId ?? "",
        }));

    const [dialog, setDialog] =
        useState(null);

    const {
        data,
        error,
        isPending,
        isError,
        isFetching,
        isPlaceholderData,
        refetch,
    } = useInvitations(
        user,
        filters,
    );

    if (
        data &&
        !isFetching &&
        !isError &&
        !isPlaceholderData
    ) {
        const { totalPages } =
            getInvitationPagination(data);

        if (filters.page > totalPages) {
            setFilters((previous) => ({
                ...previous,
                page: totalPages,
            }));
        }
    }

    const handleFiltersChange = (
        nextFilters,
    ) => {
        setFilters({
            ...nextFilters,
            organizationId:
                scope.isSuperAdmin
                    ? nextFilters.organizationId
                    : scope.organizationId,
        });
    };

    const handleView = (invitation) => {
        if (
            !canViewInvitation(
                user,
                invitation,
            )
        ) {
            return;
        }

        const invitationId =
            getInvitationId(invitation);

        if (!invitationId) {
            return;
        }

        setDialog({
            type: "details",
            invitationId,
        });
    };

    const handleCreated = () => {
        setFilters((previous) => ({
            ...previous,
            page: 1,
        }));
    };

    const filterComponentKey =
        JSON.stringify({
            organizationId:
                filters.organizationId,
            workspaceId:
                filters.workspaceId,
            teamId:
                filters.teamId,
            email:
                filters.email,
            role:
                filters.role,
            status:
                filters.status,
            sortType:
                filters.sortType,
        });

    const ScopeIcon =
        scope.isSuperAdmin
            ? Globe2
            : Building2;

    return (
        <main className="space-y-6 p-4 sm:p-6">
            <header className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2">
                    <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
                        Invitations
                    </h1>

                    <p className="text-sm text-zinc-500">
                        View and manage invitations.
                    </p>

                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                        <ScopeIcon className="size-4" />

                        {scope.isSuperAdmin
                            ? "All organizations"
                            : "Your organization"}
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        disabled={isFetching}
                        onClick={() => refetch()}
                        className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-900 disabled:opacity-50"
                    >
                        <RefreshCw
                            className={clsx(
                                "size-4",
                                isFetching &&
                                    "animate-spin",
                            )}
                        />

                        Refresh
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            setDialog({
                                type: "create",
                            })
                        }
                        className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-3 py-2 text-xs font-medium text-zinc-950 hover:bg-zinc-300"
                    >
                        <MailPlus className="size-4" />

                        Create invitation
                    </button>
                </div>
            </header>

            {!scope.isSuperAdmin && (
                <div className="flex flex-wrap items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/40 px-4 py-3">
                    <Building2 className="size-4 text-zinc-500" />

                    <span className="text-xs text-zinc-400">
                        Organization ID
                    </span>

                    <span className="break-all font-mono text-xs text-zinc-300">
                        {scope.organizationId}
                    </span>
                </div>
            )}

            <InvitationFilters
                key={filterComponentKey}
                filters={filters}
                scope={scope}
                onChange={handleFiltersChange}
                disabled={isFetching}
            />

            {filters.status === "EXPIRED" && (
                <p className="text-xs text-zinc-500">
                    This filter matches the stored
                    Expired status. Pending invitations
                    past their expiration date may
                    appear under Pending instead.
                </p>
            )}

            <InvitationTable
                data={data}
                filters={filters}
                onChange={handleFiltersChange}
                onRetry={() => refetch()}
                onView={handleView}
                showOrganization={
                    scope.isSuperAdmin
                }
                isPending={isPending}
                isError={isError}
                isFetching={isFetching}
                isPlaceholderData={
                    isPlaceholderData
                }
                error={error}
            />

            <InvitationDialogs
                user={user}
                scope={scope}
                dialog={dialog}
                organizationId={
                    filters.organizationId
                }
                onChange={setDialog}
                onCreated={handleCreated}
            />
        </main>
    );
}

export default function InvitationPage() {
    const {
        data: authData,
        isPending,
        isError,
        isSuccess,
        refetch,
    } = useCurrentUser();

    const user =
        authData?.user ?? authData;

    if (isPending) {
        return (
            <div
                role="status"
                className="flex min-h-80 items-center justify-center gap-2 text-sm text-zinc-500"
            >
                <LoaderCircle className="size-5 animate-spin" />

                Verifying access...
            </div>
        );
    }

    if (isError || !isSuccess) {
        return (
            <PageMessage
                icon={AlertCircle}
                title="Unable to verify access"
                description="Your account information could not be loaded."
            >
                <button
                    type="button"
                    onClick={() => refetch()}
                    className="mt-4 rounded-lg border border-zinc-800 px-4 py-2 text-xs text-zinc-300 hover:bg-zinc-900"
                >
                    Try again
                </button>
            </PageMessage>
        );
    }

    if (!canManageInvitations(user)) {
        return (
            <PageMessage
                icon={ShieldAlert}
                title="Access restricted"
                description="Your account does not have permission to manage invitations."
            />
        );
    }

    const scope =
        getInvitationManagementScope(user);

    if (!scope) {
        return (
            <PageMessage
                icon={Building2}
                title="Organization required"
                description="Your account must belong to an organization before you can manage its invitations."
            />
        );
    }

    const managementKey = [
        scope.userId,
        scope.role,
        scope.organizationId,
    ].join(":");

    return (
        <InvitationManagement
            key={managementKey}
            user={user}
            scope={scope}
        />
    );
}
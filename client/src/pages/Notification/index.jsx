import { useState } from "react";

import {
    useQueryClient,
} from "@tanstack/react-query";

import {
    AlertCircle,
    Bell,
    LoaderCircle,
    RefreshCw,
    ShieldAlert,
    Eye,
} from "lucide-react";

import clsx from "clsx";

import QUERY_KEYS from "@/api/queryKeys";

import { useCurrentUser } from "@/hooks/auth/useAuth";

import { canRequestNotificationDetails } from "@/utils/notificationPermissions";

import {
    useNotifications,
    useUnreadNotificationCount,
} from "@/hooks/notification/useNotification";

import {
    NOTIFICATION_DEFAULT_FILTERS,
    NOTIFICATION_PAGE_SIZE_OPTIONS,
    NOTIFICATION_ROLE,
} from "@/constants/notification";

import {
    notificationFiltersSchema,
} from "@/validation/notification/notification.schema";

import {
    getNotificationScope,
    getNotificationScopeLabel,
    getNotificationPagination,
    getNotificationId
} from "@/utils/notification";

import NotificationReadTabs from "./components/NotificationReadTabs";
import NotificationFilters from "./components/NotificationFilters";
import NotificationList from "./components/NotificationList";
import NotificationPagination from "./components/NotificationPagination";
import NotificationDetails from "./components/NotificationDetails";
import NotificationBulkActions from "./components/NotificationBulkActions";

const EMPTY_NOTIFICATIONS = [];

function getActiveFilterCount(filters) {
    return [
        filters.organizationId,
        filters.senderId,
        filters.entityId,
        filters.entityType,
        filters.type,
        filters.startDate,
        filters.endDate,

        filters.sortType !== "desc"
            ? filters.sortType
            : "",
    ].filter(Boolean).length;
}

function NotificationInbox({ user }) {
    const queryClient =
        useQueryClient();

    const [filters, setFilters] =
        useState(() => ({
            ...NOTIFICATION_DEFAULT_FILTERS,
        }));

    const [isRefreshing, setIsRefreshing] = useState(false);

    const [
        selectedNotificationId,
        setSelectedNotificationId,
    ] = useState(null);

    const [
        isBulkMutating,
        setIsBulkMutating,
    ] = useState(false);

    const scope =
        getNotificationScope(
            user,
            filters.organizationId,
        );

    const {
        data,
        isPending,
        isFetching,
        isError,
        isPlaceholderData,
        error,
        refetch,
    } = useNotifications(
        user,
        filters,
        Boolean(scope),
    );

    const {
        data: unreadCount,
        isError: isUnreadCountError,
    } = useUnreadNotificationCount(
        user,
        filters.organizationId,
        Boolean(scope),
    );

    const notifications =
        data?.docs ??
        EMPTY_NOTIFICATIONS;

    const pagination =
        getNotificationPagination(data);

    const activeFilterCount =
        getActiveFilterCount(filters);

    const controlsDisabled =
        isFetching ||
        isPlaceholderData ||
        isRefreshing ||
        isBulkMutating ||
        Boolean(selectedNotificationId);

    const isOutOfRange =
        Boolean(data) &&
        !isFetching &&
        !isError &&
        !isPlaceholderData &&
        filters.page >
        pagination.totalPages;

    const handleReadFilterChange = (
        isRead,
    ) => {
        if (controlsDisabled) {
            return;
        }

        setFilters((previous) => ({
            ...previous,
            isRead,
            page: 1,
        }));
    };

    const handleFiltersChange = (
        values,
    ) => {
        if (controlsDisabled) {
            return;
        }

        const result =
            notificationFiltersSchema.safeParse({
                ...values,
                page: 1,
            });

        if (!result.success) {
            return;
        }

        setFilters(result.data);
    };

    const handleResetFilters = () => {
        if (controlsDisabled) {
            return;
        }

        setFilters((previous) => ({
            ...NOTIFICATION_DEFAULT_FILTERS,

            isRead: previous.isRead,

            limit: previous.limit,
        }));
    };

    const handlePageChange = (page) => {
        if (
            controlsDisabled ||
            !Number.isInteger(page) ||
            page < 1 ||
            page > pagination.totalPages
        ) {
            return;
        }

        setFilters((previous) => ({
            ...previous,
            page,
        }));
    };

    const handleLimitChange = (limit) => {
        if (
            controlsDisabled ||
            !NOTIFICATION_PAGE_SIZE_OPTIONS.includes(
                limit,
            )
        ) {
            return;
        }

        setFilters((previous) => ({
            ...previous,
            limit,
            page: 1,
        }));
    };

    const handleRefresh = async () => {
        if (
            !scope ||
            controlsDisabled
        ) {
            return;
        }

        setIsRefreshing(true);

        try {
            await queryClient.invalidateQueries({
                queryKey:
                    QUERY_KEYS.notification.lists(
                        scope.userId,
                        scope.role,
                    ),
            });
        } finally {
            setIsRefreshing(false);
        }
    };
    const handleViewNotification = (
        notification,
    ) => {
        if (
            controlsDisabled ||
            !canRequestNotificationDetails(
                user,
                notification,
            )
        ) {
            return;
        }

        const id =
            getNotificationId(notification);

        if (id) {
            setSelectedNotificationId(id);
        }
    };

    const handleCloseDetails = () => {
        setSelectedNotificationId(null);
    };

    const handleNotificationDeleted = () => {
        setSelectedNotificationId(null);

        setFilters((previous) => ({
            ...previous,
            page: 1,
        }));
    };

    const handleNotificationChanged = () => {
        setFilters((previous) => ({
            ...previous,
            page: 1,
        }));
    };

    const handleBulkCompleted = () => {
        setFilters((previous) => ({
            ...previous,
            page: 1,
        }));
    };

    const renderNotificationActions = (
        notification,
    ) => {
        if (
            !canRequestNotificationDetails(
                user,
                notification,
            )
        ) {
            return null;
        }

        return (
            <button
                type="button"
                aria-label={`View details for ${notification.title}`}
                title="View notification details"
                disabled={controlsDisabled}
                onClick={() =>
                    handleViewNotification(
                        notification,
                    )
                }
                className="
                inline-flex items-center gap-1.5
                rounded-lg border border-zinc-800
                px-2.5 py-2 text-xs text-zinc-400
                hover:bg-zinc-800
                hover:text-zinc-200
                disabled:opacity-40
            "
            >
                <Eye className="size-4" />

                <span className="hidden sm:inline">
                    Details
                </span>
            </button>
        );
    };

    if (!scope) {
        return (
            <div className="rounded-xl border border-zinc-800 p-8 text-center">
                <ShieldAlert className="mx-auto size-8 text-zinc-500" />

                <h2 className="mt-3 text-sm font-medium text-zinc-200">
                    Notification scope unavailable
                </h2>

                <p className="mt-2 text-sm text-zinc-500">
                    Your notification access could not be determined.
                </p>
            </div>
        );
    }

    return (
        <main className="mx-auto max-w-5xl space-y-6">
            <header className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2">
                    <div className="flex items-center gap-3">
                        <Bell className="size-6 text-zinc-400" />

                        <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
                            Notifications
                        </h1>
                    </div>

                    <p className="text-sm text-zinc-500">
                        {getNotificationScopeLabel(
                            scope,
                        )}
                    </p>

                    {scope.role ===
                        NOTIFICATION_ROLE.OWNER && (
                            <p className="wrap-anywhere text-xs text-zinc-600">
                                Organization:{" "}
                                {scope.organizationId}
                            </p>
                        )}
                </div>

                <button
                    type="button"
                    disabled={controlsDisabled}
                    onClick={handleRefresh}
                    className="
                        inline-flex items-center gap-2
                        rounded-lg border border-zinc-800
                        px-3 py-2 text-sm text-zinc-300
                        hover:bg-zinc-900
                        disabled:opacity-40
                    "
                >
                    <RefreshCw
                        className={clsx(
                            "size-4",

                            (isFetching ||
                                isRefreshing) &&
                            "animate-spin",
                        )}
                    />

                    Refresh
                </button>
            </header>
            <NotificationBulkActions
                user={user}
                disabled={
                    isFetching ||
                    isPlaceholderData ||
                    isRefreshing ||
                    Boolean(selectedNotificationId)
                }
                onBusyChange={setIsBulkMutating}
                onCompleted={handleBulkCompleted}
            />
            <NotificationReadTabs
                value={filters.isRead}
                unreadCount={
                    isUnreadCountError
                        ? undefined
                        : unreadCount
                }
                disabled={controlsDisabled}
                onChange={handleReadFilterChange}
            />

            <NotificationFilters
                filters={filters}
                role={scope.role}
                activeCount={activeFilterCount}
                disabled={controlsDisabled}
                onChange={handleFiltersChange}
                onReset={handleResetFilters}
            />

            {isUnreadCountError && (
                <p className="text-xs text-zinc-500">
                    Unread count is temporarily unavailable.
                </p>
            )}

            <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-zinc-500">
                    {data && !isPlaceholderData
                        ? `${pagination.totalDocs} notifications`
                        : "Notifications"}
                </p>

                <span className="text-xs text-zinc-500">
                    {filters.sortType === "asc"
                        ? "Oldest first"
                        : "Newest first"}
                </span>
            </div>

            {isOutOfRange ? (
                <div className="rounded-xl border border-zinc-800 p-8 text-center">
                    <p className="text-sm text-zinc-400">
                        This page is no longer available.
                    </p>

                    <button
                        type="button"
                        onClick={() =>
                            handlePageChange(
                                pagination.totalPages,
                            )
                        }
                        className="mt-3 text-sm text-zinc-200 underline"
                    >
                        Return to last available page
                    </button>
                </div>
            ) : (
                <NotificationList
                    notifications={notifications}
                    readFilter={filters.isRead}
                    hasFilters={activeFilterCount > 0}
                    showRecipient={!scope.isPersonal}
                    isPending={isPending}
                    isFetching={isFetching}
                    isError={isError}
                    isPlaceholderData={isPlaceholderData}
                    error={error}
                    onRetry={() => refetch()}
                    onReset={handleResetFilters}
                    renderActions={renderNotificationActions}
                />
            )}

            {data &&
                !isError &&
                !isOutOfRange && (
                    <NotificationPagination
                        data={data}
                        isFetching={isFetching}
                        disabled={controlsDisabled}
                        onPageChange={handlePageChange}
                        onLimitChange={handleLimitChange}
                    />
                )}
            {selectedNotificationId && (
                <NotificationDetails
                    key={selectedNotificationId}
                    user={user}
                    notificationId={
                        selectedNotificationId
                    }
                    onClose={handleCloseDetails}
                    onDeleted={handleNotificationDeleted}
                    onChanged={handleNotificationChanged}
                />
            )}
        </main>
    );
}

export default function NotificationPage() {
    const {
        data: authData,
        isPending,
        isError,
        isSuccess,
        refetch,
    } = useCurrentUser();

    const user = authData?.user ?? authData;

    const scope = getNotificationScope(user);

    console.log("Auth Data:", authData);
    console.log("User:", user);
    console.log("User ID:", user?._id);
    console.log("User Role:", user?.role);
    console.log("Organization ID:", user?.organizationId);
    console.log("Notification Scope:", scope);

    if (isPending) {
        return (
            <div
                role="status"
                className="flex min-h-64 items-center justify-center gap-2 text-sm text-zinc-500"
            >
                <LoaderCircle className="size-5 animate-spin" />

                Loading notifications...
            </div>
        );
    }

    if (isError) {
        return (
            <div className="rounded-xl border border-zinc-800 p-8 text-center">
                <AlertCircle className="mx-auto size-8 text-red-400" />

                <p className="mt-3 text-sm text-zinc-400">
                    Unable to verify your notification access.
                </p>

                <button
                    type="button"
                    onClick={() => refetch()}
                    className="mt-4 text-sm text-zinc-200 underline"
                >
                    Try again
                </button>
            </div>
        );
    }

    if (!isSuccess || !scope) {
        return (
            <div className="rounded-xl border border-zinc-800 p-8 text-center">
                <ShieldAlert className="mx-auto size-8 text-zinc-500" />

                <h2 className="mt-3 text-sm font-medium text-zinc-200">
                    Notification access unavailable
                </h2>

                <p className="mt-2 text-sm text-zinc-500">
                    A valid user role and organization context are required.
                </p>
            </div>
        );
    }

    return (
        <NotificationInbox
            key={`${scope.userId}:${scope.role}:${scope.organizationId}`}
            user={user}
        />
    );
}
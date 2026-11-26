import {
    AlertCircle,
    BellOff,
    Inbox,
    RefreshCw,
} from "lucide-react";

import clsx from "clsx";

import {
    NOTIFICATION_READ_FILTER,
} from "@/constants/notification";

import NotificationItem from "./NotificationItem";

function NotificationSkeleton() {
    return (
        <div
            aria-hidden="true"
            className="
                flex animate-pulse gap-3
                rounded-xl border border-zinc-800
                bg-zinc-950 p-4
            "
        >
            <div className="size-10 shrink-0 rounded-lg bg-zinc-800" />

            <div className="flex-1 space-y-3">
                <div className="h-2.5 w-24 rounded bg-zinc-800" />

                <div className="h-4 w-2/3 rounded bg-zinc-800" />

                <div className="h-3 w-full rounded bg-zinc-900" />

                <div className="h-3 w-1/3 rounded bg-zinc-900" />
            </div>
        </div>
    );
}

function NotificationListError({
    error,
    onRetry,
    isFetching,
}) {
    const status =
        error?.response?.status;

    const message =
        error?.response?.data?.message ??
        error?.message ??
        "Unable to load notifications.";

    return (
        <div
            role="alert"
            className="rounded-xl border border-zinc-800 px-5 py-12 text-center"
        >
            <AlertCircle className="mx-auto size-8 text-red-400" />

            <h3 className="mt-4 text-sm font-medium text-zinc-200">
                {status === 403
                    ? "Access denied"
                    : "Unable to load notifications"}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-zinc-500">
                {message}
            </p>

            <button
                type="button"
                disabled={isFetching}
                onClick={onRetry}
                className="
                    mt-5 inline-flex items-center
                    gap-2 rounded-lg border
                    border-zinc-800 px-3 py-2
                    text-sm text-zinc-300
                    hover:bg-zinc-900
                    disabled:opacity-40
                "
            >
                <RefreshCw
                    className={clsx(
                        "size-4",
                        isFetching &&
                            "animate-spin",
                    )}
                />

                Try again
            </button>
        </div>
    );
}

function NotificationEmptyState({
    readFilter,
    hasFilters,
    onReset,
}) {
    const isUnreadFilter =
        readFilter ===
        NOTIFICATION_READ_FILTER.UNREAD;

    const Icon = isUnreadFilter
        ? BellOff
        : Inbox;

    let title = "No notifications yet";

    let description =
        "New notifications will appear here.";

    if (hasFilters) {
        title = "No matching notifications";

        description =
            "Try changing or clearing your filters.";
    } else if (isUnreadFilter) {
        title = "You're all caught up";

        description =
            "There are no unread notifications.";
    } else if (
        readFilter ===
        NOTIFICATION_READ_FILTER.READ
    ) {
        title = "No read notifications";

        description =
            "Notifications marked as read will appear here.";
    }

    return (
        <div className="rounded-xl border border-dashed border-zinc-800 px-5 py-14 text-center">
            <Icon className="mx-auto size-9 text-zinc-600" />

            <h3 className="mt-4 text-sm font-medium text-zinc-200">
                {title}
            </h3>

            <p className="mt-2 text-sm text-zinc-500">
                {description}
            </p>

            {hasFilters && onReset && (
                <button
                    type="button"
                    onClick={onReset}
                    className="mt-4 text-sm text-zinc-300 underline"
                >
                    Clear filters
                </button>
            )}
        </div>
    );
}

export default function NotificationList({
    notifications = [],
    readFilter = "",
    hasFilters = false,
    showRecipient = false,
    isPending = false,
    isFetching = false,
    isError = false,
    isPlaceholderData = false,
    error,
    onRetry,
    onReset,
    renderActions,
}) {
    if (isPending) {
        return (
            <div
                role="status"
                aria-label="Loading notifications"
                className="space-y-3"
            >
                {Array.from(
                    { length: 5 },
                    (_, index) => (
                        <NotificationSkeleton
                            key={index}
                        />
                    ),
                )}
            </div>
        );
    }

    if (isError) {
        return (
            <NotificationListError
                error={error}
                onRetry={onRetry}
                isFetching={isFetching}
            />
        );
    }

    if (notifications.length === 0) {
        return (
            <NotificationEmptyState
                readFilter={readFilter}
                hasFilters={hasFilters}
                onReset={onReset}
            />
        );
    }

    return (
        <div
            aria-busy={isFetching}
            className={clsx(
                "space-y-3 transition-opacity",

                isPlaceholderData &&
                    "opacity-60",
            )}
        >
            {notifications.map(
                (notification) => (
                    <NotificationItem
                        key={notification._id}
                        notification={notification}
                        showRecipient={showRecipient}
                        actions={
                            renderActions?.(
                                notification,
                            )
                        }
                    />
                ),
            )}
        </div>
    );
}
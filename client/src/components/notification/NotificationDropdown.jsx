import { Link } from "react-router-dom";

import {
    AlertCircle,
    ArrowRight,
    BellOff,
    LoaderCircle,
    RefreshCw,
    X,
} from "lucide-react";

import clsx from "clsx";

import ROUTES from "@/constants/routes";

import {
    NOTIFICATION_DEFAULT_FILTERS,
} from "@/constants/notification";

import {
    useNotifications,
} from "@/hooks/notification/useNotification";

import {
    getNotificationScope,
    getNotificationScopeLabel,
} from "@/utils/notification";

import NotificationItem from "@/pages/Notification/components/NotificationItem";

const PREVIEW_FILTERS = {
    ...NOTIFICATION_DEFAULT_FILTERS,
    page: 1,
    limit: 5,
    sortType: "desc",
};

function PreviewLoading() {
    return (
        <div
            role="status"
            className="flex items-center justify-center gap-2 px-4 py-12 text-xs text-zinc-500"
        >
            <LoaderCircle className="size-4 animate-spin" />

            Loading notifications...
        </div>
    );
}

function PreviewError({
    onRetry,
    isFetching,
}) {
    return (
        <div
            role="alert"
            className="px-4 py-10 text-center"
        >
            <AlertCircle className="mx-auto size-6 text-red-400" />

            <p className="mt-3 text-sm text-zinc-400">
                Unable to load notifications.
            </p>

            <button
                type="button"
                disabled={isFetching}
                onClick={onRetry}
                className="mt-3 text-xs text-zinc-300 underline disabled:opacity-40"
            >
                Try again
            </button>
        </div>
    );
}

function PreviewEmpty() {
    return (
        <div className="px-4 py-12 text-center">
            <BellOff className="mx-auto size-7 text-zinc-600" />

            <p className="mt-3 text-sm font-medium text-zinc-300">
                No notifications
            </p>

            <p className="mt-1 text-xs text-zinc-500">
                New notifications will appear here.
            </p>
        </div>
    );
}

export default function NotificationDropdown({
    id,
    user,
    unreadCount,
    isCountError = false,
    onRefresh,
    isRefreshing = false,
    onClose,
}) {
    const scope = getNotificationScope(user);

    const {
        data,
        isPending,
        isFetching,
        isError,
        refetch,
    } = useNotifications(
        user,
        PREVIEW_FILTERS,
        Boolean(scope),
    );

    const notifications = data?.docs ?? [];

    const hasUnreadCount =
        !isCountError &&
        Number.isInteger(unreadCount) &&
        unreadCount >= 0;

    const controlsDisabled =
        isFetching || isRefreshing;

    if (!scope) {
        return null;
    }

    return (
        <section
            id={id}
            aria-label="Notification preview"
            className="
                absolute right-0 top-full z-50 mt-2
                w-[calc(100vw_-_2rem)] max-w-sm
                overflow-hidden rounded-xl
                border border-zinc-800
                bg-zinc-950 shadow-xl
            "
        >
            <header className="flex items-start justify-between gap-3 border-b border-zinc-800 p-4">
                <div className="min-w-0 space-y-1">
                    <h2 className="text-sm font-semibold text-zinc-100">
                        Notifications
                    </h2>

                    <p className="text-xs text-zinc-500">
                        {getNotificationScopeLabel(scope)}
                    </p>

                    {hasUnreadCount && (
                        <p className="text-xs text-zinc-400">
                            {unreadCount} unread
                        </p>
                    )}
                </div>

                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        aria-label="Refresh notifications"
                        title="Refresh notifications"
                        disabled={controlsDisabled}
                        onClick={onRefresh}
                        className="
                            rounded-md p-2
                            text-zinc-500
                            hover:bg-zinc-800
                            hover:text-zinc-200
                            disabled:opacity-40
                        "
                    >
                        <RefreshCw
                            className={clsx(
                                "size-4",
                                controlsDisabled &&
                                    "animate-spin",
                            )}
                        />
                    </button>

                    <button
                        type="button"
                        aria-label="Close notifications"
                        onClick={onClose}
                        className="
                            rounded-md p-2
                            text-zinc-500
                            hover:bg-zinc-800
                            hover:text-zinc-200
                        "
                    >
                        <X className="size-4" />
                    </button>
                </div>
            </header>

            <div
                aria-busy={isFetching}
                className="max-h-[min(420px,55dvh)] overflow-y-auto overscroll-contain"
            >
                {isPending ? (
                    <PreviewLoading />
                ) : isError ? (
                    <PreviewError
                        onRetry={() => refetch()}
                        isFetching={isFetching}
                    />
                ) : notifications.length === 0 ? (
                    <PreviewEmpty />
                ) : (
                    <div className="space-y-2 p-2">
                        {notifications.map(
                            (notification) => (
                                <NotificationItem
                                    key={notification._id}
                                    notification={notification}
                                    compact
                                    showRecipient={
                                        !scope.isPersonal
                                    }
                                />
                            ),
                        )}
                    </div>
                )}
            </div>

            <footer className="border-t border-zinc-800 p-2">
                <Link
                    to={ROUTES.notification.list}
                    onClick={onClose}
                    className="
                        flex items-center justify-center
                        gap-2 rounded-lg px-3 py-2.5
                        text-xs font-medium text-zinc-300
                        hover:bg-zinc-900
                        hover:text-zinc-100
                    "
                >
                    View all notifications

                    <ArrowRight className="size-4" />
                </Link>
            </footer>
        </section>
    );
}
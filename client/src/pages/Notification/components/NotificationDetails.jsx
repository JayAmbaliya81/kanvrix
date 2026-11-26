import { useState } from "react";

import { useNavigate } from "react-router-dom";

import {
    AlertCircle,
    LoaderCircle,
    ShieldAlert,
    ArrowUpRight
} from "lucide-react";

import {
    useNotification,
} from "@/hooks/notification/useNotification";

import {
    useProject,
} from "@/hooks/project/useProject";

import {
    NOTIFICATION_ROLE,
} from "@/constants/notification";

import { getNotificationActionPath } from "@/utils/notificationNavigation";

import {
    getNotificationId,
    getNotificationTypeLabel,
    getNotificationEntityLabel,
    formatNotificationDate,
} from "@/utils/notification";

import {
    canAccessNotification,
} from "@/utils/notificationPermissions";

import NotificationDialog from "./NotificationDialog";
import NotificationIcon from "./NotificationIcon";
import NotificationSender from "./NotificationSender";
import NotificationActions from "./NotificationActions";

function InformationRow({
    label,
    children,
}) {
    return (
        <div className="grid gap-1 py-2 sm:grid-cols-[120px_1fr] sm:gap-4">
            <dt className="text-xs text-zinc-500">
                {label}
            </dt>

            <dd className="min-w-0 wrap-anywhere text-sm text-zinc-300">
                {children ?? "—"}
            </dd>
        </div>
    );
}

function NotificationInformation({
    notification,
}) {
    return (
        <div className="space-y-4">
            <div className="flex items-start gap-3">
                <NotificationIcon
                    type={notification.type}
                    size="lg"
                />

                <div className="min-w-0 space-y-1">
                    <p className="text-xs text-zinc-500">
                        {getNotificationTypeLabel(
                            notification.type,
                        )}
                    </p>

                    <h3 className="wrap-anywhere text-lg font-semibold text-zinc-100">
                        {notification.title}
                    </h3>

                    <p className="text-xs text-zinc-400">
                        {notification.isRead
                            ? "Read"
                            : "Unread"}
                    </p>
                </div>
            </div>

            <p className="wrap-anywhere whitespace-pre-wrap text-sm leading-relaxed text-zinc-400">
                {notification.message}
            </p>

            <dl className="divide-y divide-zinc-800 border-y border-zinc-800">
                <InformationRow label="Sender">
                    <NotificationSender
                        notification={notification}
                        showEmail
                    />
                </InformationRow>

                <InformationRow label="Recipient ID">
                    {getNotificationId(
                        notification.userId,
                    )}
                </InformationRow>

                <InformationRow label="Organization ID">
                    {getNotificationId(
                        notification.organizationId,
                    )}
                </InformationRow>

                <InformationRow label="Project ID">
                    {getNotificationId(
                        notification.projectId,
                    )}
                </InformationRow>

                <InformationRow label="Entity type">
                    {getNotificationEntityLabel(
                        notification.entityType,
                    )}
                </InformationRow>

                <InformationRow label="Entity ID">
                    {getNotificationId(
                        notification.entityId,
                    )}
                </InformationRow>

                <InformationRow label="Created">
                    {formatNotificationDate(
                        notification.createdAt,
                    )}
                </InformationRow>

                <InformationRow label="Read at">
                    {notification.readAt
                        ? formatNotificationDate(
                            notification.readAt,
                        )
                        : "Not read yet"}
                </InformationRow>

                <InformationRow label="Last updated">
                    {formatNotificationDate(
                        notification.updatedAt,
                    )}
                </InformationRow>
            </dl>
        </div>
    );
}

function NotificationDetailsError({
    error,
    onRetry,
    isFetching,
}) {
    const status =
        error?.response?.status;

    const isForbidden =
        status === 403;

    const isMissing =
        status === 404;

    const Icon = isForbidden
        ? ShieldAlert
        : AlertCircle;

    return (
        <div
            role="alert"
            className="px-5 py-10 text-center"
        >
            <Icon className="mx-auto size-8 text-zinc-500" />

            <h3 className="mt-3 text-sm font-medium text-zinc-200">
                {isForbidden
                    ? "Access denied"
                    : isMissing
                        ? "Notification not found"
                        : "Unable to load notification"}
            </h3>

            <p className="mt-2 text-sm text-zinc-500">
                {error?.response?.data?.message ??
                    error?.message ??
                    "The notification could not be retrieved."}
            </p>

            {!isForbidden && !isMissing && (
                <button
                    type="button"
                    disabled={isFetching}
                    onClick={onRetry}
                    className="mt-4 text-sm text-zinc-300 underline disabled:opacity-40"
                >
                    Try again
                </button>
            )}
        </div>
    );
}

export default function NotificationDetails({
    user,
    notificationId,
    onClose,
    onDeleted,
    onChanged,
}) {
    const navigate = useNavigate();

    const [isBusy, setIsBusy] = useState(false);

    const {
        data: notification,
        isPending,
        isFetching,
        isError,
        isSuccess,
        isFetchedAfterMount,
        error,
        refetch,
    } = useNotification(
        user,
        notificationId,
    );

    const requiresProject =
        user?.role ===
        NOTIFICATION_ROLE.PROJECT_MANAGER;

    const projectId = requiresProject
        ? getNotificationId(
            notification?.projectId,
        )
        : null;

    const {
        data: project,
        isSuccess: isProjectSuccess,
        isFetching: isProjectFetching,
        isError: isProjectError,
        refetch: refetchProject,
    } = useProject(projectId);

    const hasVerifiedDetails =
        isSuccess &&
        isFetchedAfterMount &&
        !isError &&
        Boolean(notification);

    const canManage =
        hasVerifiedDetails &&
        (
            !requiresProject ||
            (
                isProjectSuccess &&
                !isProjectError &&
                !isProjectFetching
            )
        ) &&
        canAccessNotification({
            user,
            notification,
            project,
        });

    const actionPath = hasVerifiedDetails
        ? getNotificationActionPath(
            notification?.actionUrl,
        )
        : null;

    const handleOpenRelatedItem = () => {
        if (
            !hasVerifiedDetails ||
            !actionPath ||
            isBusy ||
            isFetching
        ) {
            return;
        }

        onClose();

        navigate(actionPath);
    };

    const handleDeleted = (id) => {
        onDeleted?.(id);
    };

    return (
        <NotificationDialog
            title="Notification details"
            onClose={onClose}
            isBusy={isBusy}
            className="max-w-xl"
        >
            {isError ? (
                <NotificationDetailsError
                    error={error}
                    isFetching={isFetching}
                    onRetry={() => refetch()}
                />
            ) : isPending ||
                !hasVerifiedDetails ? (
                <div
                    role="status"
                    className="flex items-center justify-center gap-2 px-5 py-14 text-sm text-zinc-500"
                >
                    <LoaderCircle className="size-5 animate-spin" />

                    Loading notification...
                </div>
            ) : (
                <>
                    <div className="p-5">
                        <NotificationInformation
                            notification={notification}
                        />
                    </div>

                    <footer className="space-y-3 border-t border-zinc-800 p-5">
                        {requiresProject &&
                            isProjectError && (
                                <div className="space-y-2">
                                    <p className="text-xs text-zinc-500">
                                        Unable to verify project permissions.
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            refetchProject()
                                        }
                                        className="text-xs text-zinc-300 underline"
                                    >
                                        Retry permission check
                                    </button>
                                </div>
                            )}

                        {requiresProject &&
                            isProjectFetching && (
                                <p className="text-xs text-zinc-500">
                                    Verifying project permissions...
                                </p>
                            )}

                        {!canManage &&
                            !isProjectFetching &&
                            !isProjectError && (
                                <p className="text-xs text-zinc-500">
                                    Individual actions are unavailable for this notification.
                                </p>
                            )}
                        {actionPath && (
                            <button
                                type="button"
                                disabled={isBusy || isFetching}
                                onClick={handleOpenRelatedItem}
                                className="
                                    inline-flex items-center justify-center
                                    gap-2 rounded-lg border border-zinc-800
                                    px-3 py-2 text-xs font-medium
                                    text-zinc-300 hover:bg-zinc-800
                                    disabled:opacity-40
                                "
                            >
                                Open related item

                                <ArrowUpRight className="size-4" />
                            </button>

                        )}
                        <NotificationActions
                            user={user}
                            notification={notification}
                            canManage={canManage}
                            disabled={isFetching}
                            onBusyChange={setIsBusy}
                            onDeleted={handleDeleted}
                            onChanged={onChanged}
                        />
                    </footer>
                </>
            )}
        </NotificationDialog>
    );
}
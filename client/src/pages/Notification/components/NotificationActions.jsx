import {
    useRef,
    useState,
} from "react";

import {
    useQueryClient,
} from "@tanstack/react-query";

import {
    Check,
    LoaderCircle,
    Mail,
    Trash2,
} from "lucide-react";

import { toast } from "sonner";

import {
    useMarkNotificationAsRead,
    useMarkNotificationAsUnread,
    useDeleteNotification,
} from "@/hooks/notification/useNotification";

import {
    getNotificationId,
} from "@/utils/notification";

import {
    invalidateNotificationQueries,
    removeNotificationDetail,
} from "@/utils/notificationCache";

import NotificationConfirmDialog from "./NotificationConfirmDialog";

const BUTTON_CLASS = `
    inline-flex items-center justify-center
    gap-2 rounded-lg border border-zinc-800
    px-3 py-2 text-xs font-medium
    text-zinc-300 hover:bg-zinc-800
    disabled:cursor-not-allowed
    disabled:opacity-40
`;

export default function NotificationActions({
    user,
    notification,
    canManage = false,
    disabled = false,
    onBusyChange,
    onDeleted,
    onChanged,
}) {
    const queryClient =
        useQueryClient();

    const markRead =
        useMarkNotificationAsRead();

    const markUnread =
        useMarkNotificationAsUnread();

    const deleteMutation =
        useDeleteNotification();

    const mutationLock = useRef(false);

    const [operation, setOperation] =
        useState(null);

    const [isDeleteOpen, setIsDeleteOpen] =
        useState(false);

    const [deleteError, setDeleteError] =
        useState("");

    const notificationId =
        getNotificationId(notification);

    const isBusy =
        operation !== null;

    const isUnread =
        notification?.isRead === false;

    const controlsDisabled =
        disabled || isBusy;

    const beginOperation = (value) => {
        mutationLock.current = true;

        setOperation(value);

        onBusyChange?.(true);
    };

    const finishOperation = () => {
        mutationLock.current = false;

        setOperation(null);

        onBusyChange?.(false);
    };

    const handleReadChange = async () => {
        if (
            !canManage ||
            !notificationId ||
            controlsDisabled ||
            mutationLock.current
        ) {
            return;
        }

        const mutation = isUnread
            ? markRead
            : markUnread;

        beginOperation("read-state");

        try {
            await mutation.mutateAsync(
                notificationId,
            );

            toast.success(
                isUnread
                    ? "Notification marked as read."
                    : "Notification marked as unread.",
            );

            await invalidateNotificationQueries(
                queryClient,
                user,
            );

            onChanged?.();
        } catch (error) {
            toast.error(
                error?.response?.data?.message ??
                error?.message ??
                "Unable to update notification.",
            );

            await invalidateNotificationQueries(
                queryClient,
                user,
            );
        } finally {
            finishOperation();
        }
    };

    const handleDelete = async () => {
        if (
            !canManage ||
            !notificationId ||
            controlsDisabled ||
            mutationLock.current
        ) {
            return;
        }

        setDeleteError("");

        beginOperation("delete");

        let deleted = false;

        try {
            await deleteMutation.mutateAsync(
                notificationId,
            );

            deleted = true;
        } catch (error) {
            setDeleteError(
                error?.response?.data?.message ??
                error?.message ??
                "Unable to delete notification.",
            );
        } finally {
            if (deleted) {
                setIsDeleteOpen(false);

                toast.success(
                    "Notification deleted.",
                );
            }

            finishOperation();
        }

        if (deleted) {
            onDeleted?.(notificationId);
        }

        await invalidateNotificationQueries(
            queryClient,
            user,
        );

        if (deleted) {
            removeNotificationDetail(
                queryClient,
                user,
                notificationId,
            );
        }
    };

    if (!canManage || !notificationId) {
        return null;
    }

    return (
        <>
            <div className="flex flex-wrap items-center gap-2">
                <button
                    type="button"
                    disabled={controlsDisabled}
                    onClick={handleReadChange}
                    className={BUTTON_CLASS}
                >
                    {operation === "read-state" ? (
                        <LoaderCircle className="size-4 animate-spin" />
                    ) : isUnread ? (
                        <Check className="size-4" />
                    ) : (
                        <Mail className="size-4" />
                    )}

                    {isUnread
                        ? "Mark as read"
                        : "Mark as unread"}
                </button>

                <button
                    type="button"
                    disabled={controlsDisabled}
                    onClick={() => {
                        setDeleteError("");
                        setIsDeleteOpen(true);
                    }}
                    className="
                        inline-flex items-center gap-2
                        rounded-lg border border-red-500/20
                        px-3 py-2 text-xs font-medium
                        text-red-400 hover:bg-red-500/10
                        disabled:opacity-40
                    "
                >
                    <Trash2 className="size-4" />

                    Delete
                </button>
            </div>

            {isDeleteOpen && (
                <NotificationConfirmDialog
                    title="Delete notification?"
                    description={`"${notification.title}" will be permanently deleted.`}
                    confirmLabel="Delete notification"
                    destructive
                    isPending={
                        operation === "delete"
                    }
                    error={deleteError}
                    onClose={() => {
                        if (!mutationLock.current) {
                            setIsDeleteOpen(false);
                        }
                    }}
                    onConfirm={handleDelete}
                />
            )}
        </>
    );
}
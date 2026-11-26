import {
    useRef,
    useState,
} from "react";

import {
    useQueryClient,
} from "@tanstack/react-query";

import {
    CheckCheck,
    Trash2,
} from "lucide-react";

import { toast } from "sonner";

import {
    useMarkAllNotificationsAsRead,
    useDeleteAllNotifications,
} from "@/hooks/notification/useNotification";

import {
    canManagePersonalNotifications,
} from "@/utils/notificationPermissions";

import {
    invalidateNotificationQueries,
} from "@/utils/notificationCache";

import NotificationConfirmDialog from "./NotificationConfirmDialog";

const BULK_ACTION = {
    READ: "read",
    DELETE: "delete",
};

const ACTION_CONFIG = {
    [BULK_ACTION.READ]: {
        title:
            "Mark all personal notifications as read?",

        description:
            "Every unread notification addressed to you will be marked as read, including notifications outside the current filters.",

        confirmLabel:
            "Mark all mine as read",

        successMessage:
            "All personal notifications marked as read.",

        destructive: false,
    },

    [BULK_ACTION.DELETE]: {
        title:
            "Delete all personal notifications?",

        description:
            "Every notification addressed to you will be permanently deleted, including read and unread notifications outside the current filters. Other users' notifications will not be deleted.",

        confirmLabel:
            "Delete all mine",

        successMessage:
            "All personal notifications deleted.",

        destructive: true,
    },
};

export default function NotificationBulkActions({
    user,
    disabled = false,
    onBusyChange,
    onCompleted,
}) {
    const queryClient =
        useQueryClient();

    const markAllRead =
        useMarkAllNotificationsAsRead();

    const deleteAll =
        useDeleteAllNotifications();

    const mutationLock = useRef(false);

    const [action, setAction] =
        useState(null);

    const [isBusy, setIsBusy] =
        useState(false);

    const [error, setError] =
        useState("");

    const canManage =
        canManagePersonalNotifications(user);

    const controlsDisabled =
        disabled || isBusy;

    const config =
        ACTION_CONFIG[action];

    const openConfirmation = (value) => {
        if (
            !canManage ||
            controlsDisabled
        ) {
            return;
        }

        setError("");
        setAction(value);
    };

    const closeConfirmation = () => {
        if (mutationLock.current) {
            return;
        }

        setAction(null);
        setError("");
    };

    const handleConfirm = async () => {
        if (
            !canManage ||
            !config ||
            controlsDisabled ||
            mutationLock.current
        ) {
            return;
        }

        const mutation =
            action === BULK_ACTION.DELETE
                ? deleteAll
                : markAllRead;

        mutationLock.current = true;

        setIsBusy(true);
        setError("");

        onBusyChange?.(true);

        let succeeded = false;

        try {
            await mutation.mutateAsync();

            succeeded = true;

            toast.success(
                config.successMessage,
            );
        } catch (mutationError) {
            setError(
                mutationError?.response?.data?.message ??
                mutationError?.message ??
                "Unable to complete the operation.",
            );
        } finally {
            await invalidateNotificationQueries(
                queryClient,
                user,
            );

            mutationLock.current = false;

            setIsBusy(false);

            onBusyChange?.(false);
        }

        if (succeeded) {
            setAction(null);

            onCompleted?.(action);
        }
    };

    if (!canManage) {
        return null;
    }

    return (
        <>
            <section className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                <div className="space-y-1">
                    <h2 className="text-sm font-medium text-zinc-200">
                        Personal notification actions
                    </h2>

                    <p className="text-xs leading-relaxed text-zinc-500">
                        These actions affect only notifications addressed to you, regardless of the current filters.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        disabled={controlsDisabled}
                        onClick={() =>
                            openConfirmation(
                                BULK_ACTION.READ,
                            )
                        }
                        className="
                            inline-flex items-center gap-2
                            rounded-lg border border-zinc-800
                            px-3 py-2 text-xs text-zinc-300
                            hover:bg-zinc-800
                            disabled:opacity-40
                        "
                    >
                        <CheckCheck className="size-4" />

                        Mark all mine as read
                    </button>

                    <button
                        type="button"
                        disabled={controlsDisabled}
                        onClick={() =>
                            openConfirmation(
                                BULK_ACTION.DELETE,
                            )
                        }
                        className="
                            inline-flex items-center gap-2
                            rounded-lg border border-red-500/20
                            px-3 py-2 text-xs text-red-400
                            hover:bg-red-500/10
                            disabled:opacity-40
                        "
                    >
                        <Trash2 className="size-4" />

                        Delete all mine
                    </button>
                </div>
            </section>

            {config && (
                <NotificationConfirmDialog
                    title={config.title}
                    description={config.description}
                    confirmLabel={config.confirmLabel}
                    destructive={config.destructive}
                    isPending={isBusy}
                    error={error}
                    onClose={closeConfirmation}
                    onConfirm={handleConfirm}
                />
            )}
        </>
    );
}
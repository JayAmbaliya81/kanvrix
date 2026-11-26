import {
    Clock3,
    Dot,
} from "lucide-react";

import clsx from "clsx";

import {
    getNotificationId,
    getNotificationTypeLabel,
    getNotificationEntityLabel,
    formatNotificationDate,
} from "@/utils/notification";

import NotificationIcon from "./NotificationIcon";
import NotificationSender from "./NotificationSender";

export default function NotificationItem({
    notification,
    showRecipient = false,
    compact = false,
    actions,
    className,
}) {
    const isUnread =
        notification.isRead === false;

    const recipientId =
        getNotificationId(
            notification.userId,
        );

    const entityLabel =
        getNotificationEntityLabel(
            notification.entityType,
        );

    return (
        <article
            className={clsx(
                "flex items-start gap-3",
                "rounded-xl border border-zinc-800",
                "transition-colors",

                isUnread
                    ? "bg-zinc-900/80"
                    : "bg-zinc-950",

                compact ? "p-3" : "p-4",

                className,
            )}
        >
            <NotificationIcon
                type={notification.type}
                size={compact ? "sm" : "md"}
            />

            <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] text-zinc-500">
                        {getNotificationTypeLabel(
                            notification.type,
                        )}
                    </span>

                    {entityLabel && (
                        <>
                            <Dot
                                aria-hidden="true"
                                className="size-3 text-zinc-600"
                            />

                            <span className="text-[11px] text-zinc-500">
                                {entityLabel}
                            </span>
                        </>
                    )}

                    {isUnread && (
                        <span className="inline-flex items-center gap-1.5 text-[11px] text-blue-400">
                            <span
                                aria-hidden="true"
                                className="size-1.5 rounded-full bg-blue-400"
                            />

                            Unread
                        </span>
                    )}
                </div>

                <h3
                    className={clsx(
                        "wrap-anywhere text-sm",

                        isUnread
                            ? "font-semibold text-zinc-100"
                            : "font-medium text-zinc-300",
                    )}
                >
                    {notification.title}
                </h3>

                <p
                    className={clsx(
                        "wrap-anywhere whitespace-pre-wrap",
                        "text-sm leading-relaxed text-zinc-400",

                        compact &&
                            "line-clamp-2",
                    )}
                >
                    {notification.message}
                </p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
                    <NotificationSender
                        notification={notification}
                    />

                    <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500">
                        <Clock3
                            aria-hidden="true"
                            className="size-3.5"
                        />

                        {formatNotificationDate(
                            notification.createdAt,
                        )}
                    </span>
                </div>

                {showRecipient &&
                    recipientId && (
                        <p className="wrap-anywhere text-[11px] text-zinc-500">
                            Recipient:{" "}

                            <span className="font-mono text-zinc-400">
                                {recipientId}
                            </span>
                        </p>
                    )}
            </div>

            {actions && (
                <div className="shrink-0">
                    {actions}
                </div>
            )}
        </article>
    );
}
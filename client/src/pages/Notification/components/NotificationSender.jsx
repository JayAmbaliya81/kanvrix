import { useState } from "react";

import {
    Bell,
    UserRound,
} from "lucide-react";

import clsx from "clsx";

import {
    NOTIFICATION_TYPE,
} from "@/constants/notification";

import {
    getNotificationSender,
    getNotificationSenderName,
} from "@/utils/notification";

function getInitials(name) {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase();
}

function getSafeAvatarUrl(value) {
    if (typeof value !== "string") {
        return null;
    }

    try {
        const url = new URL(value);

        if (
            url.protocol !== "https:" ||
            url.username ||
            url.password
        ) {
            return null;
        }

        return url.href;
    } catch {
        return null;
    }
}

function SenderAvatar({
    sender,
    name,
    isSystem,
}) {
    const [hasError, setHasError] =
        useState(false);

    const avatarUrl =
        getSafeAvatarUrl(
            sender?.avatarUrl,
        );

    return (
        <div
            aria-hidden="true"
            className="
                flex size-5 shrink-0
                items-center justify-center
                overflow-hidden rounded-full
                border border-zinc-700
                bg-zinc-800
            "
        >
            {avatarUrl && !hasError ? (
                <img
                    src={avatarUrl}
                    alt=""
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() =>
                        setHasError(true)
                    }
                    className="size-full object-cover"
                />
            ) : isSystem ? (
                <Bell className="size-3 text-zinc-400" />
            ) : sender ? (
                <span className="text-[9px] font-medium text-zinc-300">
                    {getInitials(name)}
                </span>
            ) : (
                <UserRound className="size-3 text-zinc-500" />
            )}
        </div>
    );
}

export default function NotificationSender({
    notification,
    showEmail = false,
    className,
}) {
    const sender =
        getNotificationSender(
            notification,
        );

    const name =
        getNotificationSenderName(
            notification,
        );

    const isSystem =
        !sender &&
        notification?.type ===
            NOTIFICATION_TYPE.SYSTEM;

    return (
        <div
            className={clsx(
                "flex min-w-0 items-center gap-2",
                className,
            )}
        >
            <SenderAvatar
                key={
                    sender?.avatarUrl ??
                    sender?._id ??
                    name
                }
                sender={sender}
                name={name}
                isSystem={isSystem}
            />

            <div className="min-w-0">
                <p className="truncate text-xs text-zinc-400">
                    {name}
                </p>

                {showEmail &&
                    sender?.email &&
                    sender.email !== name && (
                        <p className="truncate text-xs text-zinc-600">
                            {sender.email}
                        </p>
                    )}
            </div>
        </div>
    );
}
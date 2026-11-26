import clsx from "clsx";

import {
    NOTIFICATION_READ_FILTER,
} from "@/constants/notification";

const TABS = [
    {
        label: "All",
        value:
            NOTIFICATION_READ_FILTER.ALL,
    },

    {
        label: "Unread",
        value:
            NOTIFICATION_READ_FILTER.UNREAD,
    },

    {
        label: "Read",
        value:
            NOTIFICATION_READ_FILTER.READ,
    },
];

export default function NotificationReadTabs({
    value = "",
    unreadCount,
    onChange,
    disabled = false,
}) {
    const hasUnreadCount =
        Number.isInteger(unreadCount) &&
        unreadCount >= 0;

    return (
        <div
            role="group"
            aria-label="Filter by notification read state"
            className="
                inline-flex max-w-full
                items-center gap-1
                rounded-lg border
                border-zinc-800
                bg-zinc-950 p-1
            "
        >
            {TABS.map((tab) => {
                const isActive =
                    value === tab.value;

                const isUnread =
                    tab.value ===
                    NOTIFICATION_READ_FILTER.UNREAD;

                return (
                    <button
                        key={tab.value}
                        type="button"
                        aria-pressed={isActive}
                        disabled={disabled}
                        onClick={() =>
                            onChange(tab.value)
                        }
                        className={clsx(
                            "inline-flex items-center justify-center",
                            "gap-2 rounded-md px-3 py-2",
                            "text-xs font-medium transition-colors",
                            "disabled:opacity-40",

                            isActive
                                ? "bg-zinc-800 text-zinc-100"
                                : "text-zinc-500 hover:text-zinc-200",
                        )}
                    >
                        {tab.label}

                        {isUnread &&
                            hasUnreadCount && (
                                <span
                                    aria-label={`${unreadCount} unread notifications`}
                                    className={clsx(
                                        "rounded px-1.5 py-0.5",
                                        "text-[10px] tabular-nums",

                                        isActive
                                            ? "bg-zinc-700 text-zinc-200"
                                            : "bg-zinc-900 text-zinc-400",
                                    )}
                                >
                                    {unreadCount > 99
                                        ? "99+"
                                        : unreadCount}
                                </span>
                            )}
                    </button>
                );
            })}
        </div>
    );
}
import {
    useEffect,
    useId,
    useRef,
    useState,
} from "react";

import { useLocation } from "react-router-dom";

import {
    useQueryClient,
} from "@tanstack/react-query";

import { Bell } from "lucide-react";

import clsx from "clsx";

import QUERY_KEYS from "@/api/queryKeys";

import {
    useCurrentUser,
} from "@/hooks/auth/useAuth";

import {
    useUnreadNotificationCount,
} from "@/hooks/notification/useNotification";

import {
    getNotificationScope,
} from "@/utils/notification";

import NotificationDropdown from "./NotificationDropdown";

function NotificationBellContent({
    user,
    scope,
}) {
    const queryClient = useQueryClient();

    const rootRef = useRef(null);
    const buttonRef = useRef(null);
    const refreshLock = useRef(false);

    const dropdownId = useId();

    const [isOpen, setIsOpen] =
        useState(false);

    const [isRefreshing, setIsRefreshing] =
        useState(false);

    const {
        data: unreadCount,
        isError: isCountError,
    } = useUnreadNotificationCount(user);

    const hasUnreadCount =
        !isCountError &&
        Number.isInteger(unreadCount) &&
        unreadCount >= 0;

    const showBadge =
        hasUnreadCount &&
        unreadCount > 0;

    const badgeText =
        unreadCount > 99
            ? "99+"
            : unreadCount;

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        const handlePointerDown = (event) => {
            if (
                rootRef.current &&
                !rootRef.current.contains(
                    event.target,
                )
            ) {
                setIsOpen(false);
            }
        };

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                event.preventDefault();

                setIsOpen(false);

                buttonRef.current?.focus();
            }
        };

        document.addEventListener(
            "pointerdown",
            handlePointerDown,
        );

        document.addEventListener(
            "keydown",
            handleKeyDown,
        );

        return () => {
            document.removeEventListener(
                "pointerdown",
                handlePointerDown,
            );

            document.removeEventListener(
                "keydown",
                handleKeyDown,
            );
        };
    }, [isOpen]);

    const handleRefresh = async () => {
        if (refreshLock.current) {
            return;
        }

        refreshLock.current = true;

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
            refreshLock.current = false;

            setIsRefreshing(false);
        }
    };

    const handleClose = () => {
        setIsOpen(false);

        buttonRef.current?.focus();
    };

    const accessibleLabel = hasUnreadCount
        ? `Notifications, ${unreadCount} unread`
        : "Notifications";

    return (
        <div
            ref={rootRef}
            className="relative shrink-0"
        >
            <button
                ref={buttonRef}
                type="button"
                aria-label={accessibleLabel}
                aria-expanded={isOpen}
                aria-controls={
                    isOpen
                        ? dropdownId
                        : undefined
                }
                title={
                    isCountError
                        ? "Notifications — unread count unavailable"
                        : accessibleLabel
                }
                onClick={() =>
                    setIsOpen(
                        (previous) => !previous,
                    )
                }
                className={clsx(
                    "relative flex size-9 items-center justify-center",
                    "rounded-lg transition-colors",
                    "focus-visible:outline-2 focus-visible:outline-zinc-500",

                    isOpen
                        ? "bg-zinc-800 text-zinc-100"
                        : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100",
                )}
            >
                <Bell className="size-5" />

                {showBadge && (
                    <span
                        aria-hidden="true"
                        className="
                            absolute -right-1 -top-1
                            flex h-4 min-w-4
                            items-center justify-center
                            rounded-full bg-red-600
                            px-1 text-[9px]
                            font-semibold text-white
                            ring-2 ring-zinc-950
                        "
                    >
                        {badgeText}
                    </span>
                )}
            </button>

            {isOpen && (
                <NotificationDropdown
                    id={dropdownId}
                    user={user}
                    unreadCount={unreadCount}
                    isCountError={isCountError}
                    isRefreshing={isRefreshing}
                    onRefresh={handleRefresh}
                    onClose={handleClose}
                />
            )}
        </div>
    );
}

export default function NotificationBell() {
    const location = useLocation();

    const {
        data: authData,
        isSuccess,
        isError,
    } = useCurrentUser();

    const user =
        authData?.user ?? authData;

    const scope =
        getNotificationScope(user);

    if (
        !isSuccess ||
        isError ||
        !scope
    ) {
        return null;
    }

    const componentKey = [
        scope.userId,
        scope.role,
        scope.organizationId,
        location.key,
    ].join(":");

    return (
        <NotificationBellContent
            key={componentKey}
            user={user}
            scope={scope}
        />
    );
}
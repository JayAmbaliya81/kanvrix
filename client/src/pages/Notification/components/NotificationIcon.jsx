import {
    AtSign,
    Bell,
    Building2,
    CircleCheck,
    Folder,
    FolderPlus,
    Mail,
    MessageSquare,
    Pencil,
    UserCheck,
} from "lucide-react";

import clsx from "clsx";

import {
    NOTIFICATION_TYPE,
} from "@/constants/notification";

const ICON_CONFIG = {
    [NOTIFICATION_TYPE.TASK_ASSIGNED]: {
        icon: UserCheck,
        color: "text-blue-400",
    },

    [NOTIFICATION_TYPE.TASK_UPDATED]: {
        icon: Pencil,
        color: "text-zinc-400",
    },

    [NOTIFICATION_TYPE.TASK_COMPLETED]: {
        icon: CircleCheck,
        color: "text-emerald-400",
    },

    [NOTIFICATION_TYPE.TASK_COMMENT]: {
        icon: MessageSquare,
        color: "text-blue-400",
    },

    [NOTIFICATION_TYPE.PROJECT_CREATED]: {
        icon: FolderPlus,
        color: "text-emerald-400",
    },

    [NOTIFICATION_TYPE.PROJECT_UPDATED]: {
        icon: Folder,
        color: "text-zinc-400",
    },

    [NOTIFICATION_TYPE.WORKSPACE_INVITE]: {
        icon: Mail,
        color: "text-amber-400",
    },

    [NOTIFICATION_TYPE.ORGANIZATION_INVITE]: {
        icon: Building2,
        color: "text-amber-400",
    },

    [NOTIFICATION_TYPE.MENTION]: {
        icon: AtSign,
        color: "text-blue-400",
    },

    [NOTIFICATION_TYPE.SYSTEM]: {
        icon: Bell,
        color: "text-zinc-400",
    },
};

const DEFAULT_CONFIG = {
    icon: Bell,
    color: "text-zinc-400",
};

const SIZE_CONFIG = {
    sm: {
        container: "size-8",
        icon: "size-4",
    },

    md: {
        container: "size-10",
        icon: "size-5",
    },

    lg: {
        container: "size-12",
        icon: "size-6",
    },
};

export default function NotificationIcon({
    type,
    size = "md",
    className,
}) {
    const config =
        ICON_CONFIG[type] ??
        DEFAULT_CONFIG;

    const dimensions =
        SIZE_CONFIG[size] ??
        SIZE_CONFIG.md;

    const Icon = config.icon;

    return (
        <div
            aria-hidden="true"
            className={clsx(
                "flex shrink-0 items-center justify-center",
                "rounded-lg border border-zinc-800 bg-zinc-900",
                dimensions.container,
                className,
            )}
        >
            <Icon
                className={clsx(
                    dimensions.icon,
                    config.color,
                )}
            />
        </div>
    );
}
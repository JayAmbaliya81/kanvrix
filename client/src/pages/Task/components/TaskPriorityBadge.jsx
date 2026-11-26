import { clsx } from "clsx";

import {
    ChevronsDown,
    Equal,
    ChevronUp,
    ChevronsUp,
} from "lucide-react";

import { TASK_PRIORITY } from "@/constants/task";

const priorityConfig = {
    [TASK_PRIORITY.LOW]: {
        label: "Low",
        icon: ChevronsDown,
        className: "text-zinc-400",
    },

    [TASK_PRIORITY.MEDIUM]: {
        label: "Medium",
        icon: Equal,
        className: "text-zinc-300",
    },

    [TASK_PRIORITY.HIGH]: {
        label: "High",
        icon: ChevronUp,
        className: "text-amber-400",
    },

    [TASK_PRIORITY.CRITICAL]: {
        label: "Critical",
        icon: ChevronsUp,
        className: "text-red-400",
    },
};

export default function TaskPriorityBadge({
    priority,
    className,
}) {
    const config = priorityConfig[priority];

    if (!config) {
        return (
            <span className="text-xs text-zinc-500">
                {priority || "Unknown"}
            </span>
        );
    }

    const Icon = config.icon;

    return (
        <span
            className={clsx(
                "inline-flex items-center gap-1.5",
                "whitespace-nowrap text-xs font-medium",
                config.className,
                className,
            )}
        >
            <Icon className="size-4 shrink-0" />

            {config.label}
        </span>
    );
}
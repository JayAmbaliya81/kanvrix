import { clsx } from "clsx";

import {
    Circle,
    CircleDashed,
    CircleDot,
    CircleCheck,
} from "lucide-react";

import { TASK_STATUS } from "@/constants/task";

const statusConfig = {
    [TASK_STATUS.TODO]: {
        label: "To do",
        icon: Circle,
        className: "text-zinc-400 bg-zinc-800",
    },

    [TASK_STATUS.IN_PROGRESS]: {
        label: "In progress",
        icon: CircleDashed,
        className: "text-blue-400 bg-blue-500/10",
    },

    [TASK_STATUS.REVIEW]: {
        label: "Review",
        icon: CircleDot,
        className: "text-amber-400 bg-amber-500/10",
    },

    [TASK_STATUS.DONE]: {
        label: "Done",
        icon: CircleCheck,
        className: "text-emerald-400 bg-emerald-500/10",
    },
};

export default function TaskStatusBadge({
    status,
    className,
}) {
    const config = statusConfig[status];

    if (!config) {
        return (
            <span className="text-xs text-zinc-500">
                {status || "Unknown"}
            </span>
        );
    }

    const Icon = config.icon;

    return (
        <span
            className={clsx(
                "inline-flex w-fit items-center gap-1.5",
                "whitespace-nowrap rounded-md px-2 py-1",
                "text-xs font-medium",
                config.className,
                className,
            )}
        >
            <Icon className="size-3.5 shrink-0" />

            {config.label}
        </span>
    );
}
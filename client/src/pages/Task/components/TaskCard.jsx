import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import {
    GripVertical,
    CalendarDays,
    Clock,
    UserRound,
} from "lucide-react";

import { clsx } from "clsx";

import ROUTES from "@/constants/routes";

import {
    TASK_STATUS,
    TASK_STATUS_OPTIONS,
} from "@/constants/task";

import TaskCommentLink from "./TaskCommentLink";

import TaskLabels from "./TaskLabels";
import TaskPriorityBadge from "./TaskPriorityBadge";

const dateFormatter = new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
});

function formatDate(value) {
    if (!value) return null;

    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? null
        : dateFormatter.format(date);
}

export default function TaskCard({
    task,
    canManage = false,
    disabled = false,
    isDragging = false,
    onDragStart,
    onDragEnd,
    onStatusChange,
    labelLookup
}) {
    const canDrag = canManage && !disabled;

    const assignee = task.assignee;

    const dueDate = formatDate(task.dueDate);

    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        const interval = setInterval(() => {
            setNow(Date.now());
        }, 10 * 60 * 1000); // 10min

        return () => clearInterval(interval);
    }, []);

    const isOverdue = Boolean(
        task.dueDate &&
        task.status !== TASK_STATUS.DONE &&
        new Date(task.dueDate).getTime() < now
    );

    const estimatedHours = task.estimatedHours ?? 0;

    const spentHours = task.spentHours ?? 0;

    const handleDragStart = (event) => {
        if (!canDrag) {
            event.preventDefault();
            return;
        }

        onDragStart(event, task);
    };

    return (
        <article
            draggable={canDrag}
            onDragStart={handleDragStart}
            onDragEnd={onDragEnd}
            className={clsx(
                "space-y-3 rounded-lg border",
                "border-zinc-800 bg-zinc-900 p-3",
                "transition-colors hover:border-zinc-700",
                canDrag && "cursor-grab active:cursor-grabbing",
                isDragging && "opacity-40",
            )}
        >
            <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                    {canManage && !disabled ? (
                        <Link
                            to={ROUTES.task.details(task._id)}
                            draggable={false}
                            className="
                                line-clamp-2 break-words
                                text-sm font-medium
                                leading-5 text-zinc-100
                                hover:underline
                            "
                        >
                            {task.title}
                        </Link>
                    ) : (
                        <h3 className="line-clamp-2 break-words text-sm font-medium leading-5 text-zinc-100">
                            {task.title}
                        </h3>
                    )}
                </div>

                {canManage && (
                    <GripVertical
                        className="size-4 shrink-0 text-zinc-600"
                        aria-hidden="true"
                    />
                )}
            </div>
            <TaskLabels
                labels={task.labels}
                labelLookup={labelLookup}
                maxVisible={3}
            />
            {task.description && (
                <p className="line-clamp-2 break-words text-xs leading-relaxed text-zinc-500">
                    {task.description}
                </p>
            )}

            <TaskPriorityBadge priority={task.priority} />

            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                {dueDate && (
                    <div
                        className={clsx(
                            "flex items-center gap-1 text-xs",
                            isOverdue
                                ? "text-red-400"
                                : "text-zinc-500",
                        )}
                    >
                        <CalendarDays className="size-3.5" />

                        {dueDate}
                    </div>
                )}

                {(estimatedHours > 0 || spentHours > 0) && (
                    <div className="flex items-center gap-1 text-xs text-zinc-500">
                        <Clock className="size-3.5" />

                        {spentHours} / {estimatedHours}h
                    </div>
                )}
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-zinc-800 pt-3">
                <div
                    className="flex min-w-0 items-center gap-2"
                    title={
                        assignee?.name ||
                        assignee?.email ||
                        (task.assigneeId
                            ? "Unknown user"
                            : "Unassigned")
                    }
                >
                    {assignee?.avatarUrl ? (
                        <img
                            src={assignee.avatarUrl}
                            alt=""
                            draggable={false}
                            loading="lazy"
                            className="size-6 shrink-0 rounded-full object-cover"
                        />
                    ) : (
                        <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-zinc-800">
                            <UserRound className="size-3 text-zinc-400" />
                        </div>
                    )}

                    <span className="truncate text-xs text-zinc-500">
                        {assignee?.name ||
                            assignee?.email ||
                            (task.assigneeId
                                ? "Unknown user"
                                : "Unassigned")}
                    </span>
                </div>
            </div>
            
            {/* task discussion */}

            <div className="border-t border-zinc-800 pt-2">
                <TaskCommentLink
                    task={task}
                    disabled={disabled || isDragging}
                    className="px-0"
                />
            </div>
            {canManage && (
                <select
                    aria-label={`Change status of ${task.title}`}
                    value={task.status}
                    disabled={disabled}
                    onChange={(event) =>
                        onStatusChange(
                            task,
                            event.target.value,
                        )
                    }
                    onDragStart={(event) =>
                        event.stopPropagation()
                    }
                    className="
                        w-full rounded-md border
                        border-zinc-800 bg-zinc-950
                        px-2 py-1.5 text-xs text-zinc-400
                        outline-none focus:border-zinc-600
                        disabled:cursor-not-allowed
                        disabled:opacity-50
                    "
                >
                    {TASK_STATUS_OPTIONS.map((option) => (
                        <option
                            key={option.value}
                            value={option.value}
                        >
                            {option.label}
                        </option>
                    ))}
                </select>
            )}
        </article>
    );
}
import { useState,useEffect } from "react";

import {
    CalendarDays,
    CalendarCheck,
    Clock,
    UserRound,
    AlertCircle,
} from "lucide-react";

import { clsx } from "clsx";

import { TASK_STATUS } from "@/constants/task";

import TaskStatusBadge from "./TaskStatusBadge";
import TaskPriorityBadge from "./TaskPriorityBadge";

const dateFormatter = new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
});

function formatDate(value) {
    if (!value) return "Not set";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Invalid date";
    }

    return dateFormatter.format(date);
}

function InformationRow({
    label,
    icon: Icon,
    children,
}) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="flex items-center gap-2 text-sm text-zinc-500">
                {Icon && (
                    <Icon className="size-4 shrink-0" />
                )}

                {label}
            </div>

            <div className="text-sm text-zinc-300">
                {children}
            </div>
        </div>
    );
}

function UserInformation({
    user,
    fallback = "Unassigned",
}) {
    if (!user) {
        return (
            <span className="text-sm text-zinc-500">
                {fallback}
            </span>
        );
    }

    if (typeof user === "string") {
        return (
            <span
                title={user}
                className="max-w-40 truncate text-xs text-zinc-400"
            >
                {user}
            </span>
        );
    }

    return (
        <div className="flex min-w-0 items-center gap-2">
            {user.avatarUrl ? (
                <img
                    src={user.avatarUrl}
                    alt=""
                    loading="lazy"
                    className="size-8 shrink-0 rounded-full object-cover"
                />
            ) : (
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-zinc-800">
                    <UserRound className="size-4 text-zinc-400" />
                </div>
            )}

            <div className="min-w-0">
                <p className="max-w-44 truncate text-sm text-zinc-200">
                    {user.name || user.email || "Unknown user"}
                </p>

                {user.email && (
                    <p className="max-w-44 truncate text-xs text-zinc-500">
                        {user.email}
                    </p>
                )}
            </div>
        </div>
    );
}

function TimeTracking({ task }) {
    const estimatedHours = task.estimatedHours ?? 0;

    const spentHours = task.spentHours ?? 0;

    const remainingHours = Math.max(
        estimatedHours - spentHours,
        0,
    );

    const exceededHours = Math.max(
        spentHours - estimatedHours,
        0,
    );

    const hasEstimate = estimatedHours > 0;

    const progress = hasEstimate
        ? (spentHours / estimatedHours) * 100
        : 0;

    const isOverBudget =
        hasEstimate && spentHours > estimatedHours;

    return (
        <section className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/30 p-5">
            <div className="flex items-center gap-2">
                <Clock className="size-4 text-zinc-500" />

                <h2 className="font-medium text-zinc-100">
                    Time tracking
                </h2>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-zinc-800 p-3">
                    <p className="text-xs text-zinc-500">
                        Estimated
                    </p>

                    <p className="mt-1 text-xl font-semibold text-zinc-100">
                        {estimatedHours}h
                    </p>
                </div>

                <div className="rounded-lg border border-zinc-800 p-3">
                    <p className="text-xs text-zinc-500">
                        Spent
                    </p>

                    <p
                        className={clsx(
                            "mt-1 text-xl font-semibold",
                            isOverBudget
                                ? "text-amber-400"
                                : "text-zinc-100",
                        )}
                    >
                        {spentHours}h
                    </p>
                </div>
            </div>

            {hasEstimate ? (
                <>
                    <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                            <span className="text-zinc-500">
                                Estimate used
                            </span>

                            <span
                                className={clsx(
                                    isOverBudget
                                        ? "text-amber-400"
                                        : "text-zinc-300",
                                )}
                            >
                                {Math.round(progress)}%
                            </span>
                        </div>

                        <div
                            role="progressbar"
                            aria-label="Estimated hours used"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={Math.min(progress, 100)}
                            aria-valuetext={`${Math.round(progress)}% of estimate used`}
                            className="h-2 overflow-hidden rounded-full bg-zinc-800"
                        >
                            <div
                                className={clsx(
                                    "h-full rounded-full transition-all",
                                    isOverBudget
                                        ? "bg-amber-400"
                                        : "bg-zinc-300",
                                )}
                                style={{
                                    width: `${Math.min(progress, 100)}%`,
                                }}
                            />
                        </div>
                    </div>

                    <p className="text-xs text-zinc-500">
                        {isOverBudget
                            ? `${exceededHours.toFixed(2)}h over estimate`
                            : `${remainingHours.toFixed(2)}h remaining`}
                    </p>
                </>
            ) : (
                <p className="text-xs text-zinc-500">
                    No time estimate has been set.
                </p>
            )}
        </section>
    );
}

export default function TaskInformation({ task }) {
    const [now, setNow] = useState(null);

    useEffect(() => {
        const updateTime = () => setNow(Date.now());

        updateTime();

        const interval = setInterval(updateTime, 60000);

        return () => clearInterval(interval);
    }, []);
    const isOverdue = Boolean(
        task.dueDate &&
        task.status !== TASK_STATUS.DONE &&
        new Date(task.dueDate).getTime() < now
    );

    return (
        <div className="space-y-5">
            <section className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-5">
                <h2 className="mb-2 font-medium text-zinc-100">
                    Task properties
                </h2>

                <div className="divide-y divide-zinc-800">
                    <InformationRow label="Status">
                        <TaskStatusBadge status={task.status} />
                    </InformationRow>

                    <InformationRow label="Priority">
                        <TaskPriorityBadge priority={task.priority} />
                    </InformationRow>

                    <InformationRow
                        label="Assignee"
                        icon={UserRound}
                    >
                        <UserInformation user={task.assigneeId} />
                    </InformationRow>

                    <InformationRow
                        label="Reporter"
                        icon={UserRound}
                    >
                        <UserInformation
                            user={task.reporterId}
                            fallback="Unknown reporter"
                        />
                    </InformationRow>
                </div>
            </section>

            <section className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-5">
                <h2 className="mb-2 font-medium text-zinc-100">
                    Scheduling
                </h2>

                <div className="divide-y divide-zinc-800">
                    <InformationRow
                        label="Due date"
                        icon={CalendarDays}
                    >
                        <span
                            className={clsx(
                                isOverdue && "text-red-400",
                            )}
                        >
                            {formatDate(task.dueDate)}
                        </span>
                    </InformationRow>

                    <InformationRow
                        label="Completed"
                        icon={CalendarCheck}
                    >
                        {formatDate(task.completedAt)}
                    </InformationRow>

                    <InformationRow label="Created">
                        {formatDate(task.createdAt)}
                    </InformationRow>

                    <InformationRow label="Last updated">
                        {formatDate(task.updatedAt)}
                    </InformationRow>
                </div>

                {isOverdue && (
                    <div className="mt-3 flex items-center gap-2 rounded-lg bg-red-500/10 p-3 text-xs text-red-400">
                        <AlertCircle className="size-4 shrink-0" />

                        This task is overdue.
                    </div>
                )}
            </section>

            <TimeTracking task={task} />
        </div>
    );
}
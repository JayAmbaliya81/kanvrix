import {
    List,
    Columns3,
} from "lucide-react";

import { clsx } from "clsx";

import { TASK_VIEW } from "@/constants/task";

const views = [
    {
        value: TASK_VIEW.LIST,
        label: "List",
        icon: List,
    },
    {
        value: TASK_VIEW.BOARD,
        label: "Board",
        icon: Columns3,
    },
];

export default function TaskViewSwitcher({
    view,
    onChange,
}) {
    return (
        <div
            role="group"
            aria-label="Task view"
            className="flex items-center gap-1"
        >
            {views.map((item) => {
                const Icon = item.icon;

                const isActive = view === item.value;

                return (
                    <button
                        key={item.value}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => onChange(item.value)}
                        className={clsx(
                            "inline-flex items-center gap-2",
                            "border-b-2 px-3 py-3",
                            "text-sm font-medium transition-colors",
                            isActive
                                ? "border-zinc-100 text-zinc-100"
                                : "border-transparent text-zinc-500 hover:text-zinc-300",
                        )}
                    >
                        <Icon className="size-4" />

                        {item.label}
                    </button>
                );
            })}
        </div>
    );
}
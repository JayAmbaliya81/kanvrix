import { useState } from "react";

import {
    Tags,
    Pencil,
} from "lucide-react";

import TaskLabels from "./TaskLabels";
import TaskLabelSelector from "./TaskLabelSelector";

export default function TaskLabelSection({
    task,
    projectId,
    canManage = false,
    isProjectActive = false,
    disabled = false,
}) {
    const [showSelector, setShowSelector] =
        useState(false);

    const canEditLabels = Boolean(
        canManage &&
        isProjectActive &&
        projectId &&
        task?._id,
    );

    return (
        <section className="space-y-4 rounded-xl border border-zinc-800 p-4">
            <header className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <Tags className="size-4 text-zinc-500" />

                    <h2 className="text-sm font-medium text-zinc-200">
                        Labels
                    </h2>
                </div>

                {canEditLabels && (
                    <button
                        type="button"
                        disabled={disabled}
                        onClick={() =>
                            setShowSelector(true)
                        }
                        className="
                            inline-flex items-center
                            gap-1.5 rounded-md border
                            border-zinc-800 px-2.5 py-1.5
                            text-xs font-medium text-zinc-400
                            hover:bg-zinc-800
                            hover:text-zinc-100
                            disabled:opacity-50
                        "
                    >
                        <Pencil className="size-3" />

                        Manage labels
                    </button>
                )}
            </header>

            <TaskLabels
                labels={task.labels}
                maxVisible={Infinity}
                size="md"
                showEmpty
            />

            {!isProjectActive && canManage && (
                <p className="text-xs text-zinc-500">
                    Label management requires an
                    active project.
                </p>
            )}

            {canEditLabels && showSelector && (
                <TaskLabelSelector
                    key={task._id}
                    task={task}
                    projectId={projectId}
                    onClose={() =>
                        setShowSelector(false)
                    }
                />
            )}
        </section>
    );
}
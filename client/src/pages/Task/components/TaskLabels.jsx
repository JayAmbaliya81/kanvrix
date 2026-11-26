import { clsx } from "clsx";

import LabelBadge from
    "@/pages/Label/components/LabelBadge";

import {
    resolveTaskLabels,
} from "@/utils/taskLabels";

export default function TaskLabels({
    labels = [],
    labelLookup,
    maxVisible = 3,
    size = "sm",
    showEmpty = false,
    className,
}) {
    const resolvedLabels = resolveTaskLabels(
        labels,
        labelLookup,
    );

    if (!resolvedLabels.length) {
        return showEmpty ? (
            <span className="text-xs text-zinc-500">
                No labels
            </span>
        ) : null;
    }

    const visibleLabels =
        resolvedLabels.slice(0, maxVisible);

    const hiddenLabels =
        resolvedLabels.slice(maxVisible);

    return (
        <div
            className={clsx(
                "flex min-w-0 flex-wrap",
                "items-center gap-1.5",
                className,
            )}
        >
            {visibleLabels.map((label) => (
                <LabelBadge
                    key={label._id}
                    name={label.name}
                    color={label.color}
                    size={size}
                />
            ))}

            {hiddenLabels.length > 0 && (
                <span
                    title={hiddenLabels
                        .map((label) => label.name)
                        .join(", ")}
                    className="
                        inline-flex items-center
                        rounded-md border
                        border-zinc-800 bg-zinc-900
                        px-2 py-0.5 text-xs
                        font-medium text-zinc-400
                    "
                >
                    +{hiddenLabels.length}
                </span>
            )}
        </div>
    );
}
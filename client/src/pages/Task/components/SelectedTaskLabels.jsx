import { X } from "lucide-react";

import LabelBadge from
    "@/pages/Label/components/LabelBadge";

export default function SelectedTaskLabels({
    selected,
    onRemove,
    onClear,
    disabled = false,
}) {
    return (
        <section className="space-y-3">
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-zinc-300">
                    Selected ({selected.size})
                </h3>

                {selected.size > 0 && (
                    <button
                        type="button"
                        disabled={disabled}
                        onClick={onClear}
                        className="
                            text-xs text-zinc-500
                            hover:text-zinc-200
                            disabled:opacity-50
                        "
                    >
                        Clear all
                    </button>
                )}
            </div>

            <div className="flex min-h-16 flex-wrap items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/40 p-3">
                {!selected.size && (
                    <p className="text-xs text-zinc-500">
                        No labels selected.
                    </p>
                )}

                {Array.from(selected.entries()).map(
                    ([id, label]) => (
                        <div
                            key={id}
                            className="inline-flex max-w-full items-center gap-1"
                        >
                            <LabelBadge
                                name={label?.name || id}
                                color={label?.color}
                            />

                            <button
                                type="button"
                                disabled={disabled}
                                aria-label={`Remove ${label?.name || id}`}
                                onClick={() => onRemove(id)}
                                className="
                                    rounded p-1 text-zinc-500
                                    hover:bg-zinc-800
                                    hover:text-zinc-100
                                    disabled:opacity-50
                                "
                            >
                                <X className="size-3" />
                            </button>
                        </div>
                    ),
                )}
            </div>
        </section>
    );
}
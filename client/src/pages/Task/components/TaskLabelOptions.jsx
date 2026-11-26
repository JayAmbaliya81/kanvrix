import {
    Check,
    LoaderCircle,
    AlertCircle,
} from "lucide-react";

import { clsx } from "clsx";

import LabelBadge from
    "@/pages/Label/components/LabelBadge";

import {
    getLabelId,
} from "@/utils/taskLabels";

export default function TaskLabelOptions({
    labels = [],
    selected,
    onToggle,
    isPending = false,
    isError = false,
    isFetching = false,
    isPlaceholderData = false,
    error,
    onRetry,
    disabled = false,
}) {
    return (
        <div
            aria-busy={isFetching}
            className="
                max-h-64 overflow-y-auto
                rounded-lg border border-zinc-800
            "
        >
            {isPending ? (
                <div
                    role="status"
                    className="flex h-32 items-center justify-center"
                >
                    <LoaderCircle className="size-5 animate-spin text-zinc-500" />

                    <span className="sr-only">
                        Loading labels
                    </span>
                </div>
            ) : isError ? (
                <div className="space-y-3 p-4 text-center">
                    <AlertCircle className="mx-auto size-5 text-zinc-500" />

                    <p className="text-sm text-zinc-400">
                        {error?.response?.data?.message ||
                            error?.message ||
                            "Unable to load labels"}
                    </p>

                    <button
                        type="button"
                        disabled={isFetching || disabled}
                        onClick={onRetry}
                        className="
                            text-sm text-zinc-300
                            underline disabled:opacity-50
                        "
                    >
                        Try again
                    </button>
                </div>
            ) : !labels.length ? (
                <p className="p-6 text-center text-sm text-zinc-500">
                    No matching labels found.
                </p>
            ) : (
                <div className="divide-y divide-zinc-800">
                    {labels.map((label) => {
                        const id = getLabelId(label);

                        if (!id) return null;

                        const checked = selected.has(id);

                        return (
                            <button
                                key={id}
                                type="button"
                                aria-pressed={checked}
                                disabled={
                                    disabled ||
                                    isPlaceholderData
                                }
                                onClick={() => onToggle(label)}
                                className="
                                    flex w-full items-center
                                    gap-3 p-3 text-left
                                    hover:bg-zinc-900
                                    disabled:opacity-50
                                "
                            >
                                <span
                                    className={clsx(
                                        "flex size-4 shrink-0",
                                        "items-center justify-center",
                                        "rounded border",
                                        checked
                                            ? "border-zinc-100 bg-zinc-100 text-zinc-900"
                                            : "border-zinc-700",
                                    )}
                                >
                                    {checked && (
                                        <Check className="size-3" />
                                    )}
                                </span>

                                <div className="min-w-0 flex-1 space-y-1">
                                    <LabelBadge
                                        name={label.name}
                                        color={label.color}
                                    />

                                    {label.description && (
                                        <p className="truncate text-xs text-zinc-500">
                                            {label.description}
                                        </p>
                                    )}
                                </div>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
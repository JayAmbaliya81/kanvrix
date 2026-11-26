import {
    LoaderCircle,
    AlertCircle,
} from "lucide-react";

import {
    useLabel,
} from "@/hooks/label/useLabel";

import LabelDialog from "./LabelDialog";
import LabelBadge from "./LabelBadge";

function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return date.toLocaleString();
}

function InformationRow({
    label,
    children,
}) {
    return (
        <div className="flex items-start justify-between gap-4">
            <span className="shrink-0 text-sm text-zinc-500">
                {label}
            </span>

            <div className="min-w-0 break-all text-right text-sm text-zinc-300">
                {children}
            </div>
        </div>
    );
}

export default function LabelDetailsDialog({
    labelId,
    projectId,
    onClose,
    onEdit,
    onDelete,
}) {
    const {
        data: label,
        isPending,
        isError,
        isFetching,
        error,
        refetch,
    } = useLabel(labelId);

    const isCorrectProject =
        String(label?.projectId?._id ?? label?.projectId) ===
        String(projectId);

    return (
        <LabelDialog
            title="Label details"
            description="View information about this project label."
            onClose={onClose}
        >
            {isPending ? (
                <div
                    role="status"
                    className="flex min-h-40 items-center justify-center"
                >
                    <LoaderCircle className="size-6 animate-spin text-zinc-500" />

                    <span className="sr-only">
                        Loading label
                    </span>
                </div>
            ) : isError ? (
                <div className="space-y-4 text-center">
                    <AlertCircle className="mx-auto size-8 text-zinc-500" />

                    <p className="text-sm text-zinc-400">
                        {error?.response?.data?.message ||
                            error?.message ||
                            "Unable to load label"}
                    </p>

                    <button
                        type="button"
                        disabled={isFetching}
                        onClick={() => refetch()}
                        className="
                            rounded-lg border border-zinc-800
                            px-4 py-2 text-sm text-zinc-300
                            hover:bg-zinc-800
                            disabled:opacity-50
                        "
                    >
                        Try again
                    </button>
                </div>
            ) : !label || !isCorrectProject ? (
                <p className="text-sm text-zinc-400">
                    This label is unavailable in the
                    current project.
                </p>
            ) : (
                <div className="space-y-5">
                    <div className="space-y-3">
                        <LabelBadge
                            name={label.name}
                            color={label.color}
                            size="md"
                        />

                        <p className="whitespace-pre-wrap break-words text-sm text-zinc-400">
                            {label.description ||
                                "No description provided."}
                        </p>
                    </div>

                    <div className="space-y-4 rounded-lg border border-zinc-800 p-4">
                        <InformationRow label="Color">
                            <span className="font-mono">
                                {label.color}
                            </span>
                        </InformationRow>

                        <InformationRow label="Created">
                            {formatDate(label.createdAt)}
                        </InformationRow>

                        <InformationRow label="Updated">
                            {formatDate(label.updatedAt)}
                        </InformationRow>

                        <InformationRow label="Created by">
                            {label.createdBy?._id ||
                                label.createdBy ||
                                "—"}
                        </InformationRow>

                        <InformationRow label="Updated by">
                            {label.updatedBy?._id ||
                                label.updatedBy ||
                                "—"}
                        </InformationRow>
                    </div>

                    <footer className="flex flex-wrap justify-end gap-2 border-t border-zinc-800 pt-4">
                        <button
                            type="button"
                            disabled={isFetching}
                            onClick={() => onDelete(label)}
                            className="
                                rounded-lg border
                                border-red-500/20
                                px-4 py-2 text-sm
                                font-medium text-red-400
                                hover:bg-red-500/10
                                disabled:opacity-50
                            "
                        >
                            Delete
                        </button>

                        <button
                            type="button"
                            disabled={isFetching}
                            onClick={() => onEdit(label)}
                            className="
                                rounded-lg bg-zinc-100
                                px-4 py-2 text-sm
                                font-medium text-zinc-900
                                hover:bg-zinc-300
                                disabled:opacity-50
                            "
                        >
                            Edit label
                        </button>
                    </footer>
                </div>
            )}
        </LabelDialog>
    );
}
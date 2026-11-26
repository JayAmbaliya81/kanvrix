import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import {
    AlertTriangle,
    LoaderCircle,
} from "lucide-react";

import { toast } from "sonner";

import QUERY_KEYS from "@/api/queryKeys";

import {
    useDeleteLabel,
} from "@/hooks/label/useLabel";

import LabelDialog from "./LabelDialog";
import LabelBadge from "./LabelBadge";

export default function DeleteLabelDialog({
    label,
    projectId,
    onClose,
}) {
    const queryClient = useQueryClient();

    const mutation = useDeleteLabel();

    const [errorMessage, setErrorMessage] =
        useState("");

    const [isSubmitting, setIsSubmitting] =
        useState(false);

    const isBusy =
        isSubmitting || mutation.isPending;

    const isCorrectProject =
        String(label?.projectId?._id ?? label?.projectId) ===
        String(projectId);

    const handleDelete = async () => {
        if (
            isBusy ||
            !label?._id ||
            !isCorrectProject
        ) {
            return;
        }

        setErrorMessage("");
        setIsSubmitting(true);

        try {
            const response =
                await mutation.mutateAsync(label._id);

            await queryClient.cancelQueries({
                queryKey:
                    QUERY_KEYS.label.detail(label._id),
                exact: true,
            });

            queryClient.removeQueries({
                queryKey:
                    QUERY_KEYS.label.detail(label._id),
                exact: true,
            });

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey:
                        QUERY_KEYS.label.lists(projectId),
                }),

                queryClient.invalidateQueries({
                    queryKey:
                        QUERY_KEYS.task.lists(projectId),
                }),

                queryClient.invalidateQueries({
                    queryKey: ["task", "detail"],
                }),
            ]);

            toast.success(
                response?.message ||
                "Label deleted successfully",
            );

            onClose();
        } catch (error) {
            setErrorMessage(
                error?.response?.data?.message ||
                error?.message ||
                "Unable to delete label",
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <LabelDialog
            title="Delete label"
            description="This action cannot be undone."
            onClose={onClose}
            isBusy={isBusy}
        >
            <div className="space-y-5">
                <div className="flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/5 p-4">
                    <AlertTriangle className="size-5 shrink-0 text-red-400" />

                    <div className="space-y-2">
                        <p className="text-sm font-medium text-red-400">
                            Permanent deletion
                        </p>

                        <p className="text-sm leading-relaxed text-zinc-400">
                            This label will be permanently
                            deleted from the project.
                            Existing tasks may contain
                            references to this label.
                        </p>
                    </div>
                </div>

                <div className="space-y-2">
                    <p className="text-xs text-zinc-500">
                        Label to delete
                    </p>

                    <LabelBadge
                        name={label?.name}
                        color={label?.color}
                        size="md"
                    />
                </div>

                {!isCorrectProject && (
                    <p className="text-sm text-red-400">
                        This label does not belong to
                        the current project.
                    </p>
                )}

                {errorMessage && (
                    <p
                        role="alert"
                        className="text-sm text-red-400"
                    >
                        {errorMessage}
                    </p>
                )}

                <footer className="flex justify-end gap-2 border-t border-zinc-800 pt-4">
                    <button
                        type="button"
                        disabled={isBusy}
                        onClick={onClose}
                        className="
                            h-10 rounded-lg border
                            border-zinc-800 px-4
                            text-sm font-medium
                            text-zinc-300 hover:bg-zinc-800
                            disabled:opacity-50
                        "
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        disabled={
                            isBusy ||
                            !label?._id ||
                            !isCorrectProject
                        }
                        onClick={handleDelete}
                        className="
                            inline-flex h-10 items-center
                            justify-center gap-2 rounded-lg
                            bg-red-600 px-4 text-sm
                            font-medium text-white
                            hover:bg-red-500
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                        "
                    >
                        {isBusy && (
                            <LoaderCircle className="size-4 animate-spin" />
                        )}

                        {isBusy
                            ? "Deleting..."
                            : "Delete label"}
                    </button>
                </footer>
            </div>
        </LabelDialog>
    );
}
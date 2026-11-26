import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";

import QUERY_KEYS from "@/api/queryKeys";

import {
    LABEL_DEFAULT_COLOR,
} from "@/constants/label";

import {
    updateLabelSchema,
} from "@/validation/label/label.schema";

import {
    useLabel,
    useUpdateLabel,
} from "@/hooks/label/useLabel";

import LabelDialog from "./LabelDialog";
import LabelForm from "./LabelForm";

export default function EditLabelDialog({
    labelId,
    projectId,
    onClose,
}) {
    const {
        data: label,
        isPending,
        isError,
        isFetching,
        error,
        refetch,
    } = useLabel(labelId);

    if (isPending || isError || !label) {
        return (
            <LabelDialog
                title="Edit label"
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
                ) : (
                    <div className="space-y-4">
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
                                rounded-lg border
                                border-zinc-800 px-4 py-2
                                text-sm text-zinc-300
                                hover:bg-zinc-800
                                disabled:opacity-50
                            "
                        >
                            Try again
                        </button>
                    </div>
                )}
            </LabelDialog>
        );
    }

    const isCorrectProject =
        String(label.projectId?._id ?? label.projectId) ===
        String(projectId);

    if (!isCorrectProject) {
        return (
            <LabelDialog
                title="Edit label"
                onClose={onClose}
            >
                <p className="text-sm text-zinc-400">
                    This label does not belong to
                    the current project.
                </p>
            </LabelDialog>
        );
    }

    return (
        <EditLabelForm
            key={label._id}
            label={label}
            projectId={projectId}
            onClose={onClose}
        />
    );
}

function EditLabelForm({
    label,
    projectId,
    onClose,
}) {
    const queryClient = useQueryClient();

    const mutation = useUpdateLabel();

    const form = useForm({
        resolver: zodResolver(updateLabelSchema),

        defaultValues: {
            name: label.name ?? "",
            color: label.color ?? LABEL_DEFAULT_COLOR,
            description: label.description ?? "",
        },
    });

    const isSubmitting =
        form.formState.isSubmitting ||
        mutation.isPending;

    const handleSubmit = async (values) => {
        form.clearErrors("root.server");

        const { dirtyFields } = form.formState;

        const data = {};

        for (const field of [
            "name",
            "color",
            "description",
        ]) {
            if (
                dirtyFields[field] &&
                values[field] !== undefined
            ) {
                data[field] = values[field];
            }
        }

        if (!Object.keys(data).length) {
            onClose();
            return;
        }

        try {
            const response = await mutation.mutateAsync({
                labelId: label._id,
                data,
            });

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey:
                        QUERY_KEYS.label.lists(projectId),
                }),

                queryClient.invalidateQueries({
                    queryKey:
                        QUERY_KEYS.label.detail(label._id),
                    exact: true,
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
                "Label updated successfully",
            );

            onClose();
        } catch (error) {
            const message =
                error?.response?.data?.message ||
                error?.message ||
                "Unable to update label";

            if (error?.response?.status === 409) {
                form.setError(
                    "name",
                    {
                        type: "server",
                        message,
                    },
                    {
                        shouldFocus: true,
                    },
                );

                return;
            }

            form.setError("root.server", {
                type: "server",
                message,
            });
        }
    };

    return (
        <LabelDialog
            title="Edit label"
            description="Update this project's label information."
            onClose={onClose}
            isBusy={isSubmitting}
        >
            <LabelForm
                form={form}
                onSubmit={handleSubmit}
                onCancel={onClose}
                isSubmitting={isSubmitting}
                mode="edit"
            />
        </LabelDialog>
    );
}
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import QUERY_KEYS from "@/api/queryKeys";

import {
    LABEL_DEFAULT_COLOR,
} from "@/constants/label";

import {
    createLabelSchema,
} from "@/validation/label/label.schema";

import {
    useCreateLabel,
} from "@/hooks/label/useLabel";

import LabelDialog from "./LabelDialog";
import LabelForm from "./LabelForm";

export default function CreateLabelDialog({
    projectId,
    organizationId,
    onClose,
}) {
    const queryClient = useQueryClient();

    const mutation = useCreateLabel();

    const form = useForm({
        resolver: zodResolver(createLabelSchema),

        defaultValues: {
            organizationId,
            projectId,
            name: "",
            color: LABEL_DEFAULT_COLOR,
            description: "",
        },
    });

    const isSubmitting =
        form.formState.isSubmitting ||
        mutation.isPending;

    const handleSubmit = async (values) => {
        form.clearErrors("root.server");

        try {
            const response = await mutation.mutateAsync({
                projectId,

                data: {
                    ...values,
                    organizationId,
                    projectId,
                },
            });

            await queryClient.invalidateQueries({
                queryKey:
                    QUERY_KEYS.label.lists(projectId),
            });

            toast.success(
                response?.message ||
                "Label created successfully",
            );

            onClose();
        } catch (error) {
            const message =
                error?.response?.data?.message ||
                error?.message ||
                "Unable to create label";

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
            title="Create label"
            description="Create a new label for this project."
            onClose={onClose}
            isBusy={isSubmitting}
        >
            <LabelForm
                form={form}
                onSubmit={handleSubmit}
                onCancel={onClose}
                isSubmitting={isSubmitting}
                mode="create"
            />
        </LabelDialog>
    );
}
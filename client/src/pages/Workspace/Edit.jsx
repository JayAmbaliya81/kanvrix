import { useParams } from "react-router-dom";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { toast } from "sonner";

import {
    useWorkspace,
    useUpdateWorkspace,
} from "@/hooks/workspace/useWorkspace";

import {
    workspaceSchema,
} from "@/validation/workspace/workspace.schema";

import WorkspaceForm from "./components/WorkspaceForm";

export default function EditWorkspacePage() {
    const { workspaceId } = useParams();

    const { data } =
        useWorkspace(workspaceId);

    const mutation =
        useUpdateWorkspace();

    const {
        register,
        handleSubmit,
        setValue,
        formState: {
            errors,
        },
    } = useForm({
        values: data,

        resolver: zodResolver(
            workspaceSchema,
        ),
    });

    const onSubmit = (values) => {
        mutation.mutate(
            {
                workspaceId,
                data: values,
            },
            {
                onSuccess: (
                    response,
                ) => {
                    toast.success(
                        response.message,
                    );
                },

                onError: (
                    error,
                ) => {
                    toast.error(
                        error.message,
                    );
                },
            },
        );
    };

    return (
        <div className="mx-auto max-w-2xl p-6">
            <h1 className="mb-6 text-3xl font-semibold">
                Edit Workspace
            </h1>

            <WorkspaceForm
                register={register}
                errors={errors}
                setValue={setValue}
                onSubmit={handleSubmit(
                    onSubmit,
                )}
                isSubmitting={
                    mutation.isPending
                }
            />
        </div>
    );
}
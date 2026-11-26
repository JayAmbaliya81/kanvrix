import { useNavigate, useParams } from "react-router-dom";

import { useQueryClient } from "@tanstack/react-query";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { toast } from "sonner";

import QUERY_KEYS from "@/api/queryKeys";

import {
    useCreateWorkspace,
} from "@/hooks/workspace/useWorkspace";

import {
    workspaceSchema,
} from "@/validation/workspace/workspace.schema";

import WorkspaceForm from "./components/WorkspaceForm";

export default function CreateWorkspacePage() {
    const { organizationId } =
        useParams();

    const navigate = useNavigate();

    const queryClient =
        useQueryClient();

    const mutation =
        useCreateWorkspace();

    const {
        register,
        handleSubmit,
        setValue,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(
            workspaceSchema,
        ),

        defaultValues: {
            name: "",
            slug: "",
            description: "",
            color: "#3B82F6",
            visibility: "PRIVATE",
        },
    });

    const onSubmit = (values) => {
        mutation.mutate(
            {
                organizationId,
                data: values,
            },
            {
                onSuccess: async (
                    response,
                ) => {
                    toast.success(
                        response.message,
                    );

                    await queryClient.invalidateQueries({
                        queryKey:
                            QUERY_KEYS.workspace.list(
                                organizationId,
                            ),
                    });

                    navigate(
                        `/organizations/${organizationId}/workspaces`,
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
                Create Workspace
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
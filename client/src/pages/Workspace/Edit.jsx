import PageLoader from "@/components/ui/PageLoader";
import EmptyState from "@/components/ui/EmptyState";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

import ROUTES from "@/constants/routes";
import QUERY_KEYS from "@/api/queryKeys";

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
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { workspaceId } = useParams();

    const { data, isLoading, isError } =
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
                onSuccess: async (response) => {
                    toast.success(
                        response.message || "Workspace updated successfully"
                    );

                    const organizationId =
                        typeof data?.organizationId === "object"
                            ? data.organizationId?._id
                            : data?.organizationId;

                    await Promise.all([
                        queryClient.invalidateQueries({
                            queryKey: QUERY_KEYS.workspaces.detail(
                                workspaceId
                            ),
                        }),

                        ...(organizationId
                            ? [
                                queryClient.invalidateQueries({
                                    queryKey: QUERY_KEYS.workspaces.list(
                                        organizationId
                                    ),
                                }),
                            ]
                            : []),
                    ]);

                    navigate(
                        ROUTES.workspace.details(workspaceId),
                        { replace: true }
                    );
                },

                onError: (error) => {
                    toast.error(error.message);
                },
            }
        );
    };


    if (isLoading) return <PageLoader />;
    if (isError || !data) return <EmptyState title="Unable to load workspace" />;
    const cancelUrl = ROUTES.workspace.details(workspaceId);
    return (
        <main className="mx-auto max-w-3xl space-y-6 p-4 sm:p-6 lg:p-8">
            <Link to={cancelUrl} className="text-sm text-zinc-400 hover:text-zinc-100">← Back to workspace</Link>
            <header className="border-b border-zinc-800 pb-5">
                <p className="mb-2 text-xs uppercase tracking-widest text-zinc-500">Workspace / Settings</p>
                <h1 className="text-3xl font-semibold tracking-tight">Edit workspace</h1>
                <p className="mt-2 text-sm text-zinc-400">Update your workspace information and preferences.</p>
            </header>
            <WorkspaceForm register={register} errors={errors} setValue={setValue} onSubmit={handleSubmit(onSubmit)} isSubmitting={mutation.isPending} cancelUrl={cancelUrl} submitLabel="Save changes" />
        </main>
    );
}

import { Link, useNavigate, useParams } from "react-router-dom";

import { useQueryClient } from "@tanstack/react-query";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { toast } from "sonner";
import ROUTES from "@/constants/routes";
import QUERY_KEYS from "@/api/queryKeys";

import { useCreateWorkspace } from "@/hooks/workspace/useWorkspace";
import { workspaceSchema } from "@/validation/workspace/workspace.schema";
import WorkspaceForm from "./components/WorkspaceForm";

export default function CreateWorkspacePage() {
    const navigate = useNavigate();
    const { organizationId } =
        useParams();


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
                onSuccess: async (response) => {
                    console.log("Created workspace:", response);

                    const workspace =
                        response?.data?.workspace ??
                        response?.data ??
                        response;

                    const workspaceId = workspace?._id ?? workspace?.id;

                    toast.success(
                        response.message || "Workspace created successfully"
                    );

                    await queryClient.invalidateQueries({
                        queryKey: QUERY_KEYS.workspaces.list(
                            organizationId
                        ),
                    });

                    if (!workspaceId) {
                        console.error("Workspace ID missing:", response);

                        navigate(
                            ROUTES.workspace.list(organizationId),
                            { replace: true }
                        );

                        return;
                    }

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

    const cancelUrl = ROUTES.workspace.list(organizationId);
    return (
        <main className="mx-auto max-w-3xl space-y-6 p-4 sm:p-6 lg:p-8">
            <Link to={cancelUrl} className="text-sm text-zinc-400 hover:text-zinc-100">← Back to workspaces</Link>
            <header className="border-b border-zinc-800 pb-5">
                <p className="mb-2 text-xs uppercase tracking-widest text-zinc-500">Workspace / Create</p>
                <h1 className="text-3xl font-semibold tracking-tight">Create workspace</h1>
                <p className="mt-2 text-sm text-zinc-400">Set up a new space for your projects.</p>
            </header>
            <WorkspaceForm register={register} errors={errors} setValue={setValue} onSubmit={handleSubmit(onSubmit)} isSubmitting={mutation.isPending} cancelUrl={cancelUrl} submitLabel="Create workspace" />
        </main>
    );
}

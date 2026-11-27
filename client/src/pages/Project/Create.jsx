import { Link, useNavigate, useParams } from "react-router-dom";

import { useQueryClient } from "@tanstack/react-query";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { toast } from "sonner";

import QUERY_KEYS from "@/api/queryKeys";

import ROUTES from "@/constants/routes";

import { useCreateProject } from "@/hooks/project/useProject";

import { projectSchema } from "@/validation/project/project.schema";

import ProjectForm from "./components/ProjectForm";

export default function CreateProjectPage() {
    const { workspaceId } = useParams();

    const navigate = useNavigate();

    const queryClient = useQueryClient();

    const mutation = useCreateProject();

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(projectSchema),

        defaultValues: {
            title: "",
            slug: "",
            description: "",
            managerId: "",
            status: "PLANNING",
            priority: "MEDIUM",
            visibility: "PRIVATE",
            startDate: "",
            deadline: "",
            teamMembers: [],
        },
    });
    const onSubmit = (values) => {
        mutation.mutate(
            {
                workspaceId,
                data: values,
            },
            {
                onSuccess: async (response) => {
                    toast.success(response.message);

                    await queryClient.invalidateQueries({
                        queryKey: QUERY_KEYS.project.list(workspaceId),
                    });

                    const projectId = response?.data?._id;

                    if (!projectId) {
                        console.error("Project ID missing:", response);

                        navigate(ROUTES.project.list(workspaceId));
                        return;
                    }

                    navigate(
                        ROUTES.project.details(projectId),
                        { replace: true }
                    );
                },

                onError: (error) => {
                    console.error("Create project failed:", error);
                    toast.error(error.message);
                },
            },
        );
    };

    return (
        <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6 lg:p-8">
            <Link to={(ROUTES.project?.list?.(workspaceId) ?? ROUTES.PROJECTS.replace(":workspaceId", workspaceId))} className="text-sm text-zinc-400 hover:text-zinc-100">← Back to projects</Link>
            <header className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
                <h1 className="text-3xl font-semibold tracking-tight">
                    Create Project
                </h1>
                <p className="mt-2 text-sm text-zinc-400">Set up a new project and define its scope.</p>
            </header>

            <ProjectForm
                cancelPath={(ROUTES.project?.list?.(workspaceId) ?? ROUTES.PROJECTS.replace(":workspaceId", workspaceId))}
                submitLabel="Create project"
                register={register}
                errors={errors}
                onSubmit={handleSubmit(onSubmit)}
                isSubmitting={mutation.isPending}
            />
        </div>
    );
}
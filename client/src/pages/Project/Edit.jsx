import PageLoader from "@/components/ui/PageLoader";
import EmptyState from "@/components/ui/EmptyState";
import { useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { useQueryClient } from "@tanstack/react-query";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { toast } from "sonner";

import QUERY_KEYS from "@/api/queryKeys";
import ROUTES from "@/constants/routes";

import {
    useProject,
    useUpdateProject,
} from "@/hooks/project/useProject";

import { projectSchema } from "@/validation/project/project.schema";

import ProjectForm from "./components/ProjectForm";

export default function EditProjectPage() {
    const { projectId } = useParams();

    const navigate = useNavigate();

    const queryClient = useQueryClient();

    const { data, isLoading, isError } = useProject(projectId);

    const mutation = useUpdateProject();

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(projectSchema),
    });


    useEffect(() => {
        if (!data) return;

        reset({
            title: data.title ?? "",
            slug: data.slug ?? "",
            description: data.description ?? "",

            managerId:
                data.managerId?._id ??
                data.managerId ??
                "",

            status: data.status ?? "PLANNING",
            priority: data.priority ?? "MEDIUM",
            visibility: data.visibility ?? "PRIVATE",

            startDate: data.startDate?.slice(0, 10) || "",
            deadline: data.deadline?.slice(0, 10) || "",

            teamMembers: (data.teamMembers ?? [])
                .map((member) => member?._id ?? member)
                .filter(Boolean),
        });
    }, [data, reset]);

    const onSubmit = (values) => {
        mutation.mutate(
            {
                projectId,
                data: values,
            },
            {
                onSuccess: async (response) => {
                    toast.success(response.message);

                    await queryClient.invalidateQueries({
                        queryKey: QUERY_KEYS.project.detail(projectId),
                    });

                    navigate(
                        (ROUTES.project?.details?.(projectId) ?? ROUTES.PROJECT_DETAILS.replace(":projectId", projectId)),
                    );
                },

                onError: (error) => {
                    toast.error(error.message);
                },
            },
        );
    };

    if (isLoading) return <PageLoader />;
    if (isError || !data) return <EmptyState title="Unable to load project" description="Return to the project and try again." />;
    return (
        <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6 lg:p-8">
            <Link to={(ROUTES.project?.details?.(projectId) ?? ROUTES.PROJECT_DETAILS.replace(":projectId", projectId))} className="text-sm text-zinc-400 hover:text-zinc-100">← Back to project</Link>
            <header className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
                <h1 className="text-3xl font-semibold tracking-tight">
                    Edit Project
                </h1>
                <p className="mt-2 text-sm text-zinc-400">Update project information, settings and schedule.</p>
            </header>

            <ProjectForm
                cancelPath={(ROUTES.project?.details?.(projectId) ?? ROUTES.PROJECT_DETAILS.replace(":projectId", projectId))}
                submitLabel="Save changes"
                register={register}
                errors={errors}
                onSubmit={handleSubmit(onSubmit)}
                isSubmitting={mutation.isPending}
            />
        </div>
    );
}
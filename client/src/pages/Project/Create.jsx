import { useNavigate, useParams } from "react-router-dom";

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

                    navigate(
                        ROUTES.project.list(workspaceId),
                    );
                },

                onError: (error) => {
                    toast.error(error.message);
                },
            },
        );
    };

    return (
        <div className="mx-auto max-w-3xl p-6">
            <h1 className="mb-6 text-3xl font-semibold">
                Create Project
            </h1>

            <ProjectForm
                register={register}
                errors={errors}
                onSubmit={handleSubmit(onSubmit)}
                isSubmitting={mutation.isPending}
            />
        </div>
    );
}
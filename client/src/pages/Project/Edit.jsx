import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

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

    const { data } = useProject(projectId);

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
        if (data) {
            reset({
                title: data.title,
                slug: data.slug,
                description: data.description,
                managerId: data.managerId,
                status: data.status,
                priority: data.priority,
                visibility: data.visibility,
                startDate: data.startDate || "",
                deadline: data.deadline || "",
                teamMembers: data.teamMembers || [],
            });
        }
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
                        ROUTES.project.details(projectId),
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
                Edit Project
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
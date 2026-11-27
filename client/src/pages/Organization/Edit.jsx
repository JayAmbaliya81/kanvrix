import { useParams, useNavigate } from "react-router-dom";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

import QUERY_KEYS from "@/api/queryKeys";

import {
    useOrganization,
    useUpdateOrganization,
} from "@/hooks/organization/useOrganization";

import {
    organizationSchema,
} from "@/validation/organization/organization.schema";

import OrganizationForm from "./OrganizationForm";
import ROUTES from "@/constants/routes";

export default function EditOrganizationPage() {
    const navigate = useNavigate();
    const { organizationId } = useParams();
    const queryClient = useQueryClient();
    const { data } = useOrganization(
        organizationId,
    );

    const updateMutation =
        useUpdateOrganization();

    const {
        register,
        handleSubmit,
        setValue,
        formState: { errors },
    } = useForm({
        values: data,
        resolver: zodResolver(
            organizationSchema,
        ),
    });

    const onSubmit = (values) => {
        updateMutation.mutate(
            {
                organizationId,
                data: values,
            },
            {
                onSuccess: async (response) => {
                    toast.success(response.message);
                    await queryClient.invalidateQueries({
                        queryKey: QUERY_KEYS.organization.list(),
                    });

                    await queryClient.invalidateQueries({
                        queryKey: QUERY_KEYS.organization.detail(
                            organizationId,
                        ),
                    });
                    navigate(ROUTES.ORGANIZATIONS, {
                        replace: true,
                    });
                },

                onError: (error) => {
                    toast.error(error.message);
                },
            },
        );
    };

    return (
        <div className="mx-auto max-w-2xl p-6">
            <OrganizationForm
                register={register}
                errors={errors}
                setValue={setValue}
                isSubmitting={
                    updateMutation.isPending
                }
                onSubmit={handleSubmit(onSubmit)}
            />
        </div>
    );
} 
import { useNavigate } from "react-router-dom";

import { useQueryClient } from "@tanstack/react-query";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { toast } from "sonner";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

import QUERY_KEYS from "@/api/queryKeys";

import ROUTES from "@/constants/routes";
import OrganizationForm from "./OrganizationForm";
import { useCreateOrganization } from "@/hooks/organization/useOrganization";

import {
    organizationSchema,
} from "@/validation/organization/organization.schema";

export default function CreateOrganization() {
    const navigate = useNavigate();

    const queryClient = useQueryClient();

    const createMutation = useCreateOrganization();

    const {
        register,
        handleSubmit,
        setValue,
        formState: {
            errors,
        },
    } = useForm({
        resolver: zodResolver(
            organizationSchema,
        ),

        defaultValues: {
            name: "",
            slug: "",
            subscriptionPlan: "STARTER",
            status: "ACTIVE",
        },
    });

    const onSubmit = (values) => {
        createMutation.mutate(values, {
            onSuccess: async (response) => {
                toast.success(response.message);

                await queryClient.invalidateQueries({
                    queryKey:
                        QUERY_KEYS.organization.list(),
                });

                navigate(ROUTES.ORGANIZATIONS);
            },

            onError: (error) => {
                toast.error(error.message);
            },
        });
    };

    return (
        <OrganizationForm
            register={register}
            errors={errors}
            setValue={setValue}
            onSubmit={handleSubmit(onSubmit)}
            isSubmitting={createMutation.isPending}
            submitText="Create Organization"
        />
    );
}
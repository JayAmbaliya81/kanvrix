import { useNavigate } from "react-router-dom";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import Button from "@/components/ui/Button";
import FormField from "@/components/ui/FormField";
import Input from "@/components/ui/Input";

import ROUTES from "@/constants/routes";

// import { useLogin } from "@/hooks/auth/useAuth";
import { useAuth } from "@/hooks/useAuth";
import { loginSchema } from "@/validation/auth/auth.schema";
import { useQueryClient } from "@tanstack/react-query";

import QUERY_KEYS from "@/api/queryKeys";

export default function LoginForm() {
    const navigate = useNavigate();

    // const loginMutation = useLogin();
    const { login: loginMutation } = useAuth();

    const queryClient = useQueryClient();

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    });

    const onSubmit = (values) => {
        loginMutation.mutate(values, {
            onSuccess: async (response) => {
                toast.success(response.message);

                await queryClient.invalidateQueries({
                    queryKey: QUERY_KEYS.auth.currentUser(),
                });

                navigate(ROUTES.DASHBOARD);
            },

            onError: (error) => {
                toast.error(error.message);
            },

            // uncomment below
            // const queryClient = useQueryClient();
            // onSuccess: (response) => {
            //     toast.success(response.message);

            //     queryClient.invalidateQueries({
            //         queryKey: QUERY_KEYS.auth.currentUser(),
            //     });

            //     navigate(ROUTES.DASHBOARD);
            // }
        });
    };

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
        >
            <FormField
                htmlFor="email"
                label="Email"
                error={errors.email?.message}
            >
                <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    error={!!errors.email}
                    {...register("email")}
                />
            </FormField>

            <FormField
                htmlFor="password"
                label="Password"
                error={errors.password?.message}
            >
                <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    error={!!errors.password}
                    {...register("password")}
                />
            </FormField>

            <Button
                type="submit"
                className="w-full"
                loading={loginMutation.isPending}
            >
                Sign In
            </Button>
        </form>
    );
}
import { useNavigate } from "react-router-dom";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import Button from "@/components/ui/Button";
import FormField from "@/components/ui/FormField";
import Input from "@/components/ui/Input";

import ROUTES from "@/constants/routes";

import { useAuth } from "@/hooks/useAuth";

import { registerSchema } from "@/validation/auth/auth.schema";

export default function RegisterForm() {
    const navigate = useNavigate();

    const {register:registerMutation} = useAuth();

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            name: "",
            email: "",
            password: "",
            avatar: undefined,
        },
    });

    const onSubmit = (values) => {
        const formData = new FormData();

        formData.append("name", values.name);
        formData.append("email", values.email);
        formData.append("password", values.password);

        if (values.avatar?.[0]) {
            formData.append("avatar", values.avatar[0]);
        }

        registerMutation.mutate(formData, {
            onSuccess: (response) => {
                toast.success(response.message);

                navigate(ROUTES.LOGIN);
            },

            onError: (error) => {
                toast.error(error.message);
            },
        });
    };

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
        >
            <FormField
                htmlFor="name"
                label="Name"
                error={errors.name?.message}
            >
                <Input
                    id="name"
                    placeholder="Enter your name"
                    error={!!errors.name}
                    {...register("name")}
                />
            </FormField>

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

            <FormField
                htmlFor="avatar"
                label="Avatar"
                error={errors.avatar?.message}
            >
                <Input
                    id="avatar"
                    type="file"
                    accept="image/*"
                    {...register("avatar")}
                />
            </FormField>

            <Button
                type="submit"
                className="w-full"
                loading={registerMutation.isPending}
            >
                Create Account
            </Button>
        </form>
    );
}
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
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

    const [showPassword, setShowPassword] = useState(false);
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
            noValidate
            aria-busy={registerMutation.isPending}
        >
            <FormField
                htmlFor="name"
                label="Name"
                error={errors.name?.message}
            >
                <Input
                    id="name"
                    autoComplete="name"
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
                    autoComplete="email"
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
                <div className="relative">
                <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    className="pr-12"
                    placeholder="Enter your password"
                    error={!!errors.password}
                    {...register("password")}
                />
                    <button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-zinc-400 hover:text-zinc-100 focus-visible:outline focus-visible:outline-zinc-400">
                        {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                </div>
            </FormField>

            <FormField
                htmlFor="avatar"
                label="Profile photo (optional)"
                error={errors.avatar?.message}
            >
                <Input
                    id="avatar"
                    type="file"
                    accept="image/*"
                    className="cursor-pointer file:mr-3 file:rounded-md file:border-0 file:bg-zinc-800 file:px-3 file:py-2 file:text-sm file:text-zinc-200 hover:file:bg-zinc-700"
                    {...register("avatar")}
                />
                <p className="mt-2 text-xs text-zinc-400">Choose an image to personalize your profile.</p>
            </FormField>

            <Button
                type="submit"
                className="w-full min-h-11"
                disabled={registerMutation.isPending}
                loading={registerMutation.isPending}
            >
                Create Account
            </Button>
        </form>
    );
}
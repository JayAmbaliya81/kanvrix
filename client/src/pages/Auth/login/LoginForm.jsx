import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import Button from "@/components/ui/Button";
import FormField from "@/components/ui/FormField";
import Input from "@/components/ui/Input";

// import { useLogin } from "@/hooks/auth/useAuth";
import { useAuth } from "@/hooks/useAuth";
import { loginSchema } from "@/validation/auth/auth.schema";

export default function LoginForm() {

    // const loginMutation = useLogin();
    const { login: loginMutation } = useAuth();


    const [showPassword, setShowPassword] = useState(false);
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
            onSuccess: (response) => {
                toast.success(response.message);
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
            aria-busy={loginMutation.isPending}
        >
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
                    autoComplete="current-password"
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

            <Button
                type="submit"
                className="w-full min-h-11"
                disabled={loginMutation.isPending}
                loading={loginMutation.isPending}
            >
                Sign In
            </Button>
        </form>
    );
}
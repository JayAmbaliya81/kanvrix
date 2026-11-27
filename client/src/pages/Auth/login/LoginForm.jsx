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
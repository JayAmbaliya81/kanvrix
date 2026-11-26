import Card from "@/components/ui/Card";

import LoginForm from "./LoginForm";

export default function LoginPage() {
    return (
        <div className="flex min-h-screen items-center justify-center px-4">
            <Card className="w-full max-w-md">
                <div className="mb-8">
                    <h1 className="text-2xl font-semibold text-zinc-100">
                        Sign In
                    </h1>

                    <p className="mt-2 text-sm text-zinc-400">
                        Welcome back to Kanvrix.
                    </p>
                </div>

                <LoginForm />
            </Card>
        </div>
    );
}
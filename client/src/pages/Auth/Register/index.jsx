import Card from "@/components/ui/Card";

import RegisterForm from "./RegisterForm";

export default function RegisterPage() {
    return (
        <div className="flex min-h-screen items-center justify-center px-4">
            <Card className="w-full max-w-md">
                <div className="mb-8">
                    <h1 className="text-2xl font-semibold text-zinc-100">
                        Create Account
                    </h1>

                    <p className="mt-2 text-sm text-zinc-400">
                        Create your Kanvrix account.
                    </p>
                </div>

                <RegisterForm />
            </Card>
        </div>
    );
}
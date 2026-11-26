import { Link } from "react-router-dom";

import Card from "@/components/ui/Card";

import ROUTES from "@/constants/routes";

import { useCurrentUser } from "@/hooks/auth/useAuth";

export default function DashboardPage() {
    const { data } = useCurrentUser();

    return (
        <div className="space-y-6 p-6">
            <div>
                <h1 className="text-3xl font-semibold text-zinc-100">
                    Welcome, {data?.user?.name}
                </h1>

                <p className="mt-2 text-zinc-400">
                    Select a module to continue.
                </p>
            </div>

            <Link to={ROUTES.ORGANIZATIONS}>
                <Card className="transition-colors hover:border-zinc-700">
                    <h2 className="text-lg font-semibold text-zinc-100">
                        Organizations
                    </h2>

                    <p className="mt-2 text-sm text-zinc-400">
                        View and manage your organizations.
                    </p>
                </Card>
            </Link>
        </div>
    );
}
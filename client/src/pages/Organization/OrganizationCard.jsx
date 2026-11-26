import { Link } from "react-router-dom";

import Card from "@/components/ui/Card";
import ROUTES from "@/constants/routes";

export default function OrganizationCard({
    organization,
}) {
    return (
        <Link
            to={`/organizations/${organization._id}`}
        >
            <Card>
                <div className="flex items-start gap-4">
                    <img
                        src={organization.logoUrl}
                        alt={organization.name}
                        className="h-14 w-14 rounded-lg object-cover"
                    />

                    <div className="flex-1 space-y-1">
                        <h2 className="text-lg font-semibold text-zinc-100">
                            {organization.name}
                        </h2>

                        <p className="text-sm text-zinc-400">
                            Owner: {organization.owner?.name}
                        </p>

                        <p className="text-sm text-zinc-400">
                            Plan: {organization.subscriptionPlan}
                        </p>

                        <p className="text-sm text-zinc-400">
                            Status: {organization.status}
                        </p>
                    </div>
                </div>
            </Card>
        </Link>
    );
}
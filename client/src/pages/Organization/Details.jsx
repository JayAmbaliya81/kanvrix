import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";

import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import PageLoader from "@/components/ui/PageLoader";

import QUERY_KEYS from "@/api/queryKeys";
import ROUTES from "@/constants/routes";

import { useOrganization } from "@/hooks/organization/useOrganization";
import { useArchiveOrganization } from "@/hooks/organization/useOrganization";

export default function OrganizationDetailsPage() {
    const { organizationId } = useParams();
    const queryClient = useQueryClient();
    const {
        data,
        isLoading,
    } = useOrganization(
        organizationId,
    );

    const navigate = useNavigate();

    const archiveMutation =
        useArchiveOrganization();


    const archive = () => {
        archiveMutation.mutate(
            organizationId,
            {
                onSuccess: async (response) => {
                    toast.success(response.message);
                    await queryClient.invalidateQueries({
                        queryKey: QUERY_KEYS.organization.list(),
                    });

                    await queryClient.invalidateQueries({
                        queryKey: QUERY_KEYS.organization.detail(
                            organizationId,
                        ),
                    });
                    navigate(
                        ROUTES.ORGANIZATIONS,
                    );
                },

                onError: (error) => {
                    toast.error(error.message);
                },
            },
        );
    };

    if (isLoading) {
        return <PageLoader />;
    }

    if (!data) {
        return (
            <EmptyState
                title="Organization not found"
            />
        );
    }

    return (
        <div className="mx-auto max-w-3xl space-y-6 p-6">
            <img
                src={data.logoUrl}
                alt={data.name}
                className="h-24 w-24 rounded-xl object-cover"
            />

            <h1 className="text-3xl font-semibold">
                {data.name}
            </h1>

            <div className="space-y-2 text-zinc-400">
                <p>
                    Slug: {data.slug}
                </p>

                <p>
                    Status: {data.status}
                </p>

                <p>
                    Subscription: {data.subscriptionPlan}
                </p>
            </div>
            <div className="flex gap-3">
                <Link
                    to={`/organizations/${organizationId}/workspaces`}
                >
                    <Button>
                        View Workspaces
                    </Button>
                </Link>

                <Link
                    to={`/organizations/${organizationId}/edit`}
                >
                    <Button variant="secondary">
                        Edit
                    </Button>
                </Link>
            </div>
            <Button
                onClick={archive}
                loading={archiveMutation.isPending}
            >
                Archive Organization
            </Button>
        </div>
    );
}
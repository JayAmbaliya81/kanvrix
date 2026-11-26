import EmptyState from "@/components/ui/EmptyState";
import PageLoader from "@/components/ui/PageLoader";

import OrganizationCard from "./OrganizationCard";

export default function OrganizationList({
    organizations,
    isLoading,
}) {
    if (isLoading) {
        return <PageLoader />;
    }

    if (!organizations?.length) {
        return (
            <EmptyState
                title="No organizations found"
                description="Create your first organization to get started."
            />
        );
    }

    return (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {organizations.map((organization) => (
                <OrganizationCard
                    key={organization._id}
                    organization={organization}
                />
            ))}
        </div>
    );
}
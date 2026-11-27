import EmptyState from "@/components/ui/EmptyState";
import PageLoader from "@/components/ui/PageLoader";

import OrganizationCard from "./OrganizationCard";

export default function OrganizationList({
    organizations,
    isLoading,
    isOwner = false,
    emptyTitle = "No organizations found",
    emptyDescription = "Create your first organization to get started.",
}) {
    if (isLoading) {
        return <PageLoader />;
    }

    if (!organizations?.length) {
        return (
            <EmptyState
                title={emptyTitle}
                description={emptyDescription}
            />
        );
    }

    return (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {organizations.map((organization) => (
                <OrganizationCard
                    key={organization._id ?? organization.id}
                    organization={organization}
                    isOwner={isOwner}
                />
            ))}
        </div>
    );
}
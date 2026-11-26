import EmptyState from "@/components/ui/EmptyState";
import PageLoader from "@/components/ui/PageLoader";

import WorkspaceCard from "./WorkspaceCard";

export default function WorkspaceList({
    workspaces,
    isLoading,
}) {
    if (isLoading) {
        return <PageLoader />;
    }

    if (!workspaces?.length) {
        return (
            <EmptyState
                title="No workspaces found"
                description="Create your first workspace."
            />
        );
    }

    return (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {workspaces.map((workspace) => (
                <WorkspaceCard
                    key={workspace._id}
                    workspace={workspace}
                />
            ))}
        </div>
    );
}
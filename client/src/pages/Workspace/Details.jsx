import { Link, useParams } from "react-router-dom";

import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import PageLoader from "@/components/ui/PageLoader";

import ROUTES from "@/constants/routes";

import { useWorkspace } from "@/hooks/workspace/useWorkspace";

export default function WorkspaceDetailsPage() {
    const { workspaceId } = useParams();

    const {
        data,
        isLoading,
    } = useWorkspace(workspaceId);

    if (isLoading) {
        return <PageLoader />;
    }

    if (!data) {
        return (
            <EmptyState
                title="Workspace not found"
                description="The requested workspace does not exist."
            />
        );
    }

    return (
        <div className="mx-auto max-w-3xl space-y-6 p-6">
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                    <div
                        className="h-14 w-14 rounded-xl"
                        style={{
                            backgroundColor: data.color,
                        }}
                    />

                    <div>
                        <h1 className="text-3xl font-semibold">
                            {data.name}
                        </h1>

                        <p className="text-sm text-zinc-400">
                            {data.slug}
                        </p>
                    </div>
                </div>

                <Link
                    to={ROUTES.workspace.edit(
                        workspaceId,
                    )}
                >
                    <Button>
                        Edit
                    </Button>
                </Link>
            </div>

            <div className="space-y-4 rounded-xl border border-zinc-800 p-5">
                <div>
                    <p className="text-xs uppercase text-zinc-500">
                        Description
                    </p>

                    <p className="mt-1 text-zinc-200">
                        {data.description || "-"}
                    </p>
                </div>

                <div>
                    <p className="text-xs uppercase text-zinc-500">
                        Visibility
                    </p>

                    <p className="mt-1">
                        {data.visibility}
                    </p>
                </div>

                <div>
                    <p className="text-xs uppercase text-zinc-500">
                        Created
                    </p>

                    <p className="mt-1">
                        {new Date(
                            data.createdAt,
                        ).toLocaleString()}
                    </p>
                </div>
                <div>
                    <Link
                        to={ROUTES.project.list(
                            workspaceId,
                        )}
                    >
                        <Button>
                            View Projects
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}
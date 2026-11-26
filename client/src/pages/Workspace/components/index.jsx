import { useParams } from "react-router-dom";

import {
    useWorkspaces,
} from "@/hooks/workspace/useWorkspace";

import WorkspaceList from "./WorkspaceList";

export default function WorkspacePage() {
    const { organizationId } = useParams();

    const {
        data,
        isLoading,
    } = useWorkspaces(
        organizationId,
    );

    return (
        <div className="space-y-6 p-6">
            <div>
                <h1 className="text-3xl font-semibold">
                    Workspaces
                </h1>

                <p className="text-sm text-zinc-400">
                    Manage organization workspaces.
                </p>
            </div>

            <WorkspaceList
                workspaces={data?.docs}
                isLoading={isLoading}
            />
        </div>
    );
}
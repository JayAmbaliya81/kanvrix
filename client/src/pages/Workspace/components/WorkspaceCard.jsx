import { Link } from "react-router-dom";

import Card from "@/components/ui/Card";

export default function WorkspaceCard({
    workspace,
}) {
    return (
        <Link
            to={`/workspaces/${workspace._id}`}
        >
            <Card className="transition-colors hover:border-zinc-700">
                <div className="flex items-center gap-4">
                    <div
                        className="h-10 w-10 rounded-lg"
                        style={{
                            backgroundColor:
                                workspace.color,
                        }}
                    />

                    <div className="min-w-0 flex-1">
                        <h3 className="truncate font-medium text-zinc-100">
                            {workspace.name}
                        </h3>

                        <p className="truncate text-sm text-zinc-400">
                            {workspace.slug}
                        </p>
                    </div>
                </div>
            </Card>
        </Link>
    );
}
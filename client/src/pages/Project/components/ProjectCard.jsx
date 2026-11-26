import { Link } from "react-router-dom";

import Card from "@/components/ui/Card";

import ROUTES from "@/constants/routes";

export default function ProjectCard({
    project,
}) {
    return (
        <Link
            to={ROUTES.project.details(
                project._id,
            )}
        >
            <Card className="transition-colors hover:border-zinc-700">
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <h3 className="font-semibold">
                            {project.title}
                        </h3>

                        <span className="text-xs text-zinc-500">
                            {project.priority}
                        </span>
                    </div>

                    <p className="line-clamp-2 text-sm text-zinc-400">
                        {project.description ||
                            "No description"}
                    </p>

                    <div className="flex items-center justify-between text-xs text-zinc-500">
                        <span>
                            {project.status}
                        </span>

                        <span>
                            {project.visibility}
                        </span>
                    </div>
                </div>
            </Card>
        </Link>
    );
}
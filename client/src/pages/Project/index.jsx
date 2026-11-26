import { Link, useParams } from "react-router-dom";

import Button from "@/components/ui/Button";

import ROUTES from "@/constants/routes";

import {
    useProjects,
} from "@/hooks/project/useProject";

import ProjectList from "./components/ProjectList";

export default function ProjectPage() {
    const { workspaceId } =
        useParams();

    const {
        data,
        isLoading,
    } = useProjects(
        workspaceId,
    );

    return (
        <div className="space-y-6 p-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-semibold">
                        Projects
                    </h1>

                    <p className="text-sm text-zinc-400">
                        Manage workspace projects.
                    </p>
                </div>

                <Link
                    to={ROUTES.project.create(
                        workspaceId,
                    )}
                >
                    <Button>
                        Create Project
                    </Button>
                </Link>
                
            </div>

            <ProjectList
                projects={data?.docs}
                isLoading={isLoading}
            />
        </div>
    );
}
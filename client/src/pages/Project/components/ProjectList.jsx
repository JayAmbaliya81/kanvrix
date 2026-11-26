import EmptyState from "@/components/ui/EmptyState";
import PageLoader from "@/components/ui/PageLoader";

import ProjectCard from "./ProjectCard";

export default function ProjectList({
    projects,
    isLoading,
}) {
    if (isLoading) {
        return <PageLoader />;
    }

    if (!projects?.length) {
        return (
            <EmptyState
                title="No projects found"
                description="Create your first project."
            />
        );
    }

    return (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
                <ProjectCard
                    key={project._id}
                    project={project}
                />
            ))}
        </div>
    );
}
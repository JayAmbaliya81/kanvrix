import {
    useMutation,
    useQuery,
} from "@tanstack/react-query";

import QUERY_KEYS from "@/api/queryKeys";

import {
    archiveProject,
    createProject,
    getProject,
    getProjects,
    updateProject,
} from "@/api/project.api";

export function useProjects(
    workspaceId,
    params,
) {
    return useQuery({
        queryKey:
            QUERY_KEYS.project.list(
                workspaceId,
                params,
            ),

        queryFn: () =>
            getProjects(
                workspaceId,
                params,
            ),

        enabled: !!workspaceId,
    });
}

export function useProject(
    projectId,
) {
    return useQuery({
        queryKey:
            QUERY_KEYS.project.detail(
                projectId,
            ),

        queryFn: () =>
            getProject(projectId),

        enabled: !!projectId,
    });
}

export function useCreateProject() {
    return useMutation({
        mutationFn: createProject,
    });
}

export function useUpdateProject() {
    return useMutation({
        mutationFn: updateProject,
    });
}

export function useArchiveProject() {
    return useMutation({
        mutationFn: archiveProject,
    });
}
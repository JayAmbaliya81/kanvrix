import {
    useMutation,
    useQuery,
} from "@tanstack/react-query";

import QUERY_KEYS from "@/api/queryKeys";

import {
    createWorkspace,
    getWorkspace,
    getWorkspaces,
    updateWorkspace,
} from "@/api/workspace.api";

export function useWorkspaces(
    organizationId,
    params,
) {
    return useQuery({
        queryKey: QUERY_KEYS.workspaces.list(
            organizationId,
            params,
        ),
        queryFn: () =>
            getWorkspaces(
                organizationId,
                params,
            ),
        enabled: !!organizationId,
    });
}

export function useWorkspace(
    workspaceId,
) {
    return useQuery({
        queryKey:
            QUERY_KEYS.workspaces.detail(
                workspaceId,
            ),

        queryFn: () =>
            getWorkspace(workspaceId),

        enabled: !!workspaceId,
    });
}

export function useCreateWorkspace() {
    return useMutation({
        mutationFn: createWorkspace,
    });
}

export function useUpdateWorkspace() {
    return useMutation({
        mutationFn: updateWorkspace,
    });
}
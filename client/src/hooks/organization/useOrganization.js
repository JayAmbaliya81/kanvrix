import {
    useMutation,
    useQuery,
} from "@tanstack/react-query";

import QUERY_KEYS from "@/api/queryKeys";

import {
    archiveOrganization,
    createOrganization,
    getOrganization,
    getOrganizations,
    updateOrganization,
} from "@/api/organization.api";

export function useOrganizations(params) {
    return useQuery({
        queryKey: QUERY_KEYS.organization.list(params),
        queryFn: () => getOrganizations(params),
    });
}

export function useOrganization(
    organizationId,
) {
    return useQuery({
        queryKey:
            QUERY_KEYS.organization.detail(
                organizationId,
            ),

        queryFn: () =>
            getOrganization(organizationId),

        enabled: !!organizationId,
    });
}

export function useCreateOrganization() {
    return useMutation({
        mutationFn: createOrganization,
    });
}

export function useUpdateOrganization() {
    return useMutation({
        mutationFn: updateOrganization,
    });
}

export function useArchiveOrganization() {
    return useMutation({
        mutationFn: archiveOrganization,
    });
}
import {
    useQuery,
    useMutation,
    keepPreviousData,
} from "@tanstack/react-query";

import {
    getLabels,
    getLabel,
    createLabel,
    updateLabel,
    deleteLabel,
    getProjectLabelCatalog
} from "@/api/label.api";

import QUERY_KEYS from "@/api/queryKeys";

export const useLabels = (
    projectId,
    params = {},
    enabled = true,
) => {
    return useQuery({
        queryKey: QUERY_KEYS.label.list(
            projectId,
            params,
        ),

        queryFn: () =>
            getLabels(projectId, params),

        enabled: Boolean(projectId) && enabled,

        placeholderData: keepPreviousData,
    });
};

export const useLabel = (
    labelId,
    enabled = true,
) => {
    return useQuery({
        queryKey: QUERY_KEYS.label.detail(
            labelId,
        ),

        queryFn: () =>
            getLabel(labelId),

        enabled: Boolean(labelId) && enabled,
    });
};

export const useCreateLabel = () => {
    return useMutation({
        mutationFn: createLabel,
    });
};

export const useUpdateLabel = () => {
    return useMutation({
        mutationFn: updateLabel,
    });
};

export const useDeleteLabel = () => {
    return useMutation({
        mutationFn: deleteLabel,
    });
};

export const useProjectLabelCatalog = (
    projectId,
    enabled = true,
) => {
    return useQuery({
        queryKey:
            QUERY_KEYS.label.catalog(projectId),

        queryFn: ({ signal }) =>
            getProjectLabelCatalog(
                projectId,
                signal,
            ),

        enabled:
            Boolean(projectId) && enabled,
    });
};
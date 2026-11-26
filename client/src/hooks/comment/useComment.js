import {
    useQuery,
    useMutation,
} from "@tanstack/react-query";

import {
    getComments,
    createComment,
} from "@/api/comment.api";

import QUERY_KEYS from "@/api/queryKeys";

import {
    COMMENT_DEFAULT_FILTERS,
} from "@/constants/comment";

export const useComments = (
    taskId,
    params = {},
    enabled = true,
) => {
    const filters = {
        ...COMMENT_DEFAULT_FILTERS,
        ...params,
    };

    return useQuery({
        queryKey:
            QUERY_KEYS.comment.list(
                taskId,
                filters,
            ),

        queryFn: ({ signal }) =>
            getComments(
                taskId,
                filters,
                signal,
            ),

        enabled:
            Boolean(taskId) && enabled,
    });
};

export const useCreateComment = () => {
    return useMutation({
        mutationFn: createComment,
    });
};
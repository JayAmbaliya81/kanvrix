import { useInfiniteQuery } from "@tanstack/react-query";

import { getTasks } from "@/api/task.api";
import QUERY_KEYS from "@/api/queryKeys";

export const useBoardTasks = (
    projectId,
    status,
    filters = {},
) => {
    const params = {
        query: filters.query ?? "",
        priority: filters.priority ?? "",
        assigneeId: filters.assigneeId ?? "",
        sortBy: filters.sortBy ?? "createdAt",
        sortType: filters.sortType ?? "desc",
        status,
        limit: 20,
    };

    return useInfiniteQuery({
        queryKey: [
            ...QUERY_KEYS.task.lists(projectId),
            "board",
            params,
        ],

        queryFn: ({ pageParam }) =>
            getTasks(projectId, {
                ...params,
                page: pageParam,
            }),

        initialPageParam: 1,

        getNextPageParam: (lastPage) => {
            if (!lastPage?.hasNextPage) {
                return undefined;
            }

            return lastPage.page + 1;
        },

        enabled: Boolean(projectId && status),
    });
};
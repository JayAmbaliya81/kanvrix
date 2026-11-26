import QUERY_KEYS from "@/api/queryKeys";

export async function invalidateAttachmentQueries(
    queryClient,
    {
        taskId,
        projectId,
    },
) {
    const queries = [
        queryClient.invalidateQueries({
            queryKey:
                QUERY_KEYS.attachment.lists(
                    taskId,
                ),
        }),

        queryClient.invalidateQueries({
            queryKey:
                QUERY_KEYS.task.detail(
                    taskId,
                ),

            exact: true,
        }),
    ];

    if (projectId) {
        queries.push(
            queryClient.invalidateQueries({
                queryKey:
                    QUERY_KEYS.task.lists(
                        projectId,
                    ),
            }),
        );
    }

    return Promise.allSettled(queries);
}
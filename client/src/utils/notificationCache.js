import QUERY_KEYS from "@/api/queryKeys";

import {
    getNotificationScope,
    getNotificationId,
} from "@/utils/notification";

export async function invalidateNotificationQueries(
    queryClient,
    user,
) {
    const scope =
        getNotificationScope(user);

    if (!scope) {
        return;
    }

    await Promise.allSettled([
        queryClient.invalidateQueries({
            queryKey:
                QUERY_KEYS.notification.lists(
                    scope.userId,
                    scope.role,
                ),
        }),

        queryClient.invalidateQueries({
            queryKey:
                QUERY_KEYS.notification.details(
                    scope.userId,
                    scope.role,
                ),
        }),
    ]);
}

export function removeNotificationDetail(
    queryClient,
    user,
    notificationId,
) {
    const scope =
        getNotificationScope(user);

    const id =
        getNotificationId(notificationId);

    if (!scope || !id) {
        return;
    }

    queryClient.removeQueries({
        queryKey:
            QUERY_KEYS.notification.detail(
                scope.userId,
                scope.role,
                id,
            ),

        exact: true,
        type: "inactive",
    });
}
import {
    useQuery,
    useMutation,
    keepPreviousData,
} from "@tanstack/react-query";

import QUERY_KEYS from "@/api/queryKeys";

import {
    getNotifications,
    getNotification,
    markNotificationAsRead,
    markNotificationAsUnread,
    markAllNotificationsAsRead,
    deleteNotification,
    deleteAllNotifications,
    normalizeNotificationParams,
} from "@/api/notification.api";

import {
    NOTIFICATION_DEFAULT_FILTERS,
} from "@/constants/notification";

import {
    notificationIdSchema,
    notificationFiltersSchema,
} from "@/validation/notification/notification.schema";

import {
    getNotificationScope,
} from "@/utils/notification";

export function useNotifications(
    user,
    filters = {},
    enabled = true,
) {
    const scope = getNotificationScope(
        user,
        filters.organizationId,
    );

    const result =
        notificationFiltersSchema.safeParse({
            ...NOTIFICATION_DEFAULT_FILTERS,
            ...filters,

            organizationId:
                scope?.organizationId ?? "",
        });

    const params = result.success
        ? normalizeNotificationParams(
            result.data,
        )
        : {};

    const userId =
        scope?.userId ?? null;

    const role =
        scope?.role ?? null;

    return useQuery({
        queryKey:
            QUERY_KEYS.notification.list(
                userId,
                role,
                params,
            ),

        queryFn: ({ signal }) =>
            getNotifications(
                params,
                signal,
            ),

        enabled:
            enabled &&
            Boolean(scope) &&
            result.success,

        placeholderData: (
            previousData,
            previousQuery,
        ) => {
            const previousKey =
                previousQuery?.queryKey;

            if (
                previousKey?.[1] !== userId ||
                previousKey?.[2] !== role ||
                previousKey?.[4]?.organizationId !==
                params.organizationId
            ) {
                return undefined;
            }

            return keepPreviousData(
                previousData,
            );
        },
    });
}

export function useNotification(
    user,
    notificationId,
    enabled = true,
) {
    const scope =
        getNotificationScope(user);

    const result =
        notificationIdSchema.safeParse(
            notificationId,
        );

    const id = result.success
        ? result.data.toLowerCase()
        : null;

    return useQuery({
        queryKey:
            QUERY_KEYS.notification.detail(
                scope?.userId ?? null,
                scope?.role ?? null,
                id,
            ),

        queryFn: ({ signal }) =>
            getNotification(
                id,
                signal,
            ),

        enabled:
            enabled &&
            Boolean(scope) &&
            Boolean(id),
            
        refetchOnMount: "always",
        staleTime: 0,
        retry: false,
    });
}

export function useUnreadNotificationCount(
    user,
    organizationId = "",
    enabled = true,
) {
    const scope =
        getNotificationScope(
            user,
            organizationId,
        );

    return useQuery({
        queryKey:
            QUERY_KEYS.notification.unreadCount(
                scope?.userId ?? null,
                scope?.role ?? null,
                scope?.organizationId ?? null,
            ),

        queryFn: ({ signal }) =>
            getNotifications(
                {
                    organizationId:
                        scope.organizationId,

                    isRead: "false",
                    page: 1,
                    limit: 1,
                    sortType: "desc",
                },
                signal,
            ),

        select: (data) =>
            data.totalDocs,

        enabled:
            enabled &&
            Boolean(scope),
    });
}

export function useMarkNotificationAsRead() {
    return useMutation({
        mutationFn:
            markNotificationAsRead,

        retry: false,
    });
}

export function useMarkNotificationAsUnread() {
    return useMutation({
        mutationFn:
            markNotificationAsUnread,

        retry: false,
    });
}

export function useMarkAllNotificationsAsRead() {
    return useMutation({
        mutationFn:
            markAllNotificationsAsRead,

        retry: false,
    });
}

export function useDeleteNotification() {
    return useMutation({
        mutationFn:
            deleteNotification,

        retry: false,
    });
}

export function useDeleteAllNotifications() {
    return useMutation({
        mutationFn:
            deleteAllNotifications,

        retry: false,
    });
}
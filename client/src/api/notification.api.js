import axios from "@/api/axios";

import {
    notificationIdSchema,
    notificationFiltersSchema,
} from "@/validation/notification/notification.schema";

export function normalizeNotificationParams(
    params = {},
) {
    const validated =
        notificationFiltersSchema.parse(params);

    return Object.fromEntries(
        Object.entries(validated).filter(
            ([, value]) =>
                value !== "" &&
                value !== undefined &&
                value !== null,
        ),
    );
}

export async function getNotifications(
    params = {},
    signal,
) {
    const response = await axios.get(
        "/notifications",
        {
            params:
                normalizeNotificationParams(
                    params,
                ),
            signal,
        },
    );

    return response.data.data;
}

export async function getNotification(
    notificationId,
    signal,
) {
    const id =
        notificationIdSchema.parse(
            notificationId,
        );

    const response = await axios.get(
        `/notifications/${id}`,
        {
            signal,
        },
    );

    return response.data.data;
}

export async function markNotificationAsRead(
    notificationId,
) {
    const id =
        notificationIdSchema.parse(
            notificationId,
        );

    const response = await axios.patch(
        `/notifications/${id}/read`,
    );

    return response.data;
}

export async function markNotificationAsUnread(
    notificationId,
) {
    const id =
        notificationIdSchema.parse(
            notificationId,
        );

    const response = await axios.patch(
        `/notifications/${id}/unread`,
    );

    return response.data;
}

export async function markAllNotificationsAsRead() {
    const response = await axios.patch(
        "/notifications/read-all",
    );

    return response.data;
}

export async function deleteNotification(
    notificationId,
) {
    const id =
        notificationIdSchema.parse(
            notificationId,
        );

    const response = await axios.delete(
        `/notifications/${id}`,
    );

    return response.data;
}

export async function deleteAllNotifications() {
    const response = await axios.delete(
        "/notifications",
    );

    return response.data;
}
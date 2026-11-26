import {
    NOTIFICATION_ROLE,
} from "@/constants/notification";

import {
    getNotificationId,
} from "@/utils/notification";

export function canAccessNotification({
    user,
    notification,
    project,
}) {
    const userId =
        getNotificationId(user);

    const notificationId =
        getNotificationId(notification);

    if (!userId || !notificationId) {
        return false;
    }

    switch (user.role) {
        case NOTIFICATION_ROLE.SUPER_ADMIN:
            return true;

        case NOTIFICATION_ROLE.OWNER: {
            const userOrganizationId =
                getNotificationId(
                    user.organizationId,
                );

            const notificationOrganizationId =
                getNotificationId(
                    notification.organizationId,
                );

            return (
                Boolean(userOrganizationId) &&
                userOrganizationId ===
                    notificationOrganizationId
            );
        }

        case NOTIFICATION_ROLE.MEMBER:
            return (
                getNotificationId(
                    notification.userId,
                ) === userId
            );

        case NOTIFICATION_ROLE.PROJECT_MANAGER: {
            const projectId =
                getNotificationId(
                    notification.projectId,
                );

            return (
                Boolean(projectId) &&
                getNotificationId(project) ===
                    projectId &&
                project?.archived === false &&
                getNotificationId(
                    project.managerId,
                ) === userId
            );
        }

        default:
            return false;
    }
}

export function canRequestNotificationDetails(
    user,
    notification,
) {
    if (
        user?.role ===
        NOTIFICATION_ROLE.PROJECT_MANAGER
    ) {
        return (
            Boolean(getNotificationId(user)) &&
            Boolean(getNotificationId(notification)) &&
            Boolean(
                getNotificationId(
                    notification.projectId,
                ),
            )
        );
    }

    return canAccessNotification({
        user,
        notification,
    });
}

export function canManagePersonalNotifications(
    user,
) {
    return (
        Boolean(getNotificationId(user)) &&
        Object.values(
            NOTIFICATION_ROLE,
        ).includes(user?.role)
    );
}
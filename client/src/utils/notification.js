import {
    NOTIFICATION_ROLE,
    NOTIFICATION_TYPE_LABELS,
    NOTIFICATION_ENTITY_TYPE_LABELS,
} from "@/constants/notification";

import {
    notificationIdSchema,
    notificationOrganizationIdSchema,
} from "@/validation/notification/notification.schema";

export function getNotificationId(value) {
    const id =
        typeof value === "string"
            ? value
            : value?._id;

    const result =
        notificationIdSchema.safeParse(id);

    return result.success
        ? result.data.toLowerCase()
        : null;
}

export function getNotificationScope(
    user,
    selectedOrganizationId = "",
) {
    const userId = getNotificationId(user);

    const role = user?.role;

    if (
        !userId ||
        !Object.values(
            NOTIFICATION_ROLE,
        ).includes(role)
    ) {
        return null;
    }

    if (role === NOTIFICATION_ROLE.OWNER) {
        const organizationId =
            getNotificationId(
                user.organizationId,
            );

        if (!organizationId) {
            return null;
        }

        return {
            userId,
            role,
            organizationId,
            isPersonal: false,
        };
    }

    if (
        role === NOTIFICATION_ROLE.SUPER_ADMIN
    ) {
        if (
            selectedOrganizationId &&
            !notificationOrganizationIdSchema.safeParse(
                selectedOrganizationId,
            ).success
        ) {
            return null;
        }

        return {
            userId,
            role,
            organizationId:
                selectedOrganizationId
                    .trim()
                    .toLowerCase(),
            isPersonal: false,
        };
    }

    return {
        userId,
        role,
        organizationId: "",
        isPersonal: true,
    };
}

export function getNotificationScopeLabel(scope) {
    if (!scope) {
        return "Notifications";
    }

    if (scope.isPersonal) {
        return "Personal notifications";
    }

    if (scope.organizationId) {
        return "Organization notifications";
    }

    return "All notifications";
}

export function getNotificationTypeLabel(type) {
    return (
        NOTIFICATION_TYPE_LABELS[type] ??
        "Notification"
    );
}

export function getNotificationEntityLabel(type) {
    return (
        NOTIFICATION_ENTITY_TYPE_LABELS[type] ??
        null
    );
}

export function getNotificationSender(notification) {
    if (
        notification?.sender &&
        typeof notification.sender === "object"
    ) {
        return notification.sender;
    }

    if (
        notification?.senderId &&
        typeof notification.senderId === "object"
    ) {
        return notification.senderId;
    }

    return null;
}

export function getNotificationSenderName(
    notification,
) {
    const sender =
        getNotificationSender(notification);

    return (
        sender?.name?.trim() ||
        sender?.email?.trim() ||
        (
            notification?.type === "SYSTEM"
                ? "System"
                : "Unknown sender"
        )
    );
}

export function formatNotificationDate(value) {
    if (!value) {
        return "Unknown date";
    }

    const date = new Date(value);

    if (
        Number.isNaN(date.getTime())
    ) {
        return "Unknown date";
    }

    return new Intl.DateTimeFormat(
        undefined,
        {
            dateStyle: "medium",
            timeStyle: "short",
        },
    ).format(date);
}

export function getNotificationPagination(data) {
    const totalDocs =
        Number.isInteger(data?.totalDocs) &&
        data.totalDocs >= 0
            ? data.totalDocs
            : 0;

    const page =
        Number.isInteger(data?.page) &&
        data.page > 0
            ? data.page
            : 1;

    const limit =
        Number.isInteger(data?.limit) &&
        data.limit > 0
            ? data.limit
            : 20;

    const totalPages = Math.max(
        1,
        Math.ceil(totalDocs / limit),
    );

    const offset = (page - 1) * limit;

    const hasResults =
        totalDocs > 0 &&
        offset < totalDocs;

    return {
        totalDocs,
        page,
        limit,
        totalPages,

        hasNextPage:
            page < totalPages,

        hasPrevPage:
            page > 1,

        start:
            hasResults
                ? offset + 1
                : 0,

        end:
            hasResults
                ? Math.min(
                    offset + limit,
                    totalDocs,
                )
                : 0,
    };
}
import { isValidObjectId } from "mongoose";
import { ApiError } from "../utils/ApiError.js";

const NOTIFICATION_TYPES = [
    "TASK_ASSIGNED",
    "TASK_UPDATED",
    "TASK_COMPLETED",
    "TASK_COMMENT",
    "PROJECT_CREATED",
    "PROJECT_UPDATED",
    "WORKSPACE_INVITE",
    "ORGANIZATION_INVITE",
    "MENTION",
    "SYSTEM",
];

const ENTITY_TYPES = [
    "PROJECT",
    "TASK",
    "COMMENT",
    "WORKSPACE",
    "ORGANIZATION",
];

const URL_REGEX =
    /^(https?:\/\/|\/)[^\s]+$/i;

const validateListNotifications = (req, res, next) => {
    const {
        organizationId,
        senderId,
        entityId,
        type,
        entityType,
        isRead,
        startDate,
        endDate,
        page,
        limit,
        sortType,
    } = req.query;

    if (
        organizationId &&
        !isValidObjectId(organizationId)
    ) {
        throw new ApiError(
            400,
            "OrganizationId is invalid"
        );
    }

    if (
        senderId &&
        !isValidObjectId(senderId)
    ) {
        throw new ApiError(
            400,
            "SenderId is invalid"
        );
    }

    if (
        entityId &&
        !isValidObjectId(entityId)
    ) {
        throw new ApiError(
            400,
            "EntityId is invalid"
        );
    }

    if (
        type &&
        !NOTIFICATION_TYPES.includes(
            type.toUpperCase()
        )
    ) {
        throw new ApiError(
            400,
            "Notification type is invalid"
        );
    }

    if (
        entityType &&
        !ENTITY_TYPES.includes(
            entityType.toUpperCase()
        )
    ) {
        throw new ApiError(
            400,
            "Entity type is invalid"
        );
    }

    if (
        isRead &&
        !["true", "false"].includes(
            isRead.toLowerCase()
        )
    ) {
        throw new ApiError(
            400,
            "isRead must be true or false"
        );
    }

    if (
        startDate &&
        Number.isNaN(Date.parse(startDate))
    ) {
        throw new ApiError(
            400,
            "StartDate is invalid"
        );
    }

    if (
        endDate &&
        Number.isNaN(Date.parse(endDate))
    ) {
        throw new ApiError(
            400,
            "EndDate is invalid"
        );
    }

    if (
        page &&
        (
            Number.isNaN(parseInt(page)) ||
            parseInt(page) < 1
        )
    ) {
        throw new ApiError(
            400,
            "Page is invalid"
        );
    }

    if (
        limit &&
        (
            Number.isNaN(parseInt(limit)) ||
            parseInt(limit) < 1
        )
    ) {
        throw new ApiError(
            400,
            "Limit is invalid"
        );
    }

    if (
        sortType &&
        !["asc", "desc"].includes(
            sortType.toLowerCase()
        )
    ) {
        throw new ApiError(
            400,
            "SortType is invalid"
        );
    }

    next();
};

const validateNotificationId = (req, res, next) => {
    const { notificationId } = req.params;

    if (!notificationId?.trim()) {
        throw new ApiError(
            400,
            "NotificationId is required (not provided)!!"
        );
    }

    if (!isValidObjectId(notificationId)) {
        throw new ApiError(
            400,
            "NotificationId is invalid"
        );
    }

    next();
};

const validateActionUrl = (req, res, next) => {
    const { actionUrl } = req.body;

    if (
        actionUrl &&
        !URL_REGEX.test(actionUrl.trim())
    ) {
        throw new ApiError(
            400,
            "ActionUrl is invalid"
        );
    }

    next();
};

export {
    validateListNotifications,
    validateNotificationId,
    validateActionUrl,
};
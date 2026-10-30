import { isValidObjectId } from "mongoose";
import { ApiError } from "../utils/ApiError.js";

const TARGET_TYPES = [
    "ORGANIZATION",
    "WORKSPACE",
    "TEAM",
    "PROJECT",
    "TASK",
    "COMMENT",
    "LABEL",
    "ATTACHMENT",
    "USER",
];

const validateListActivityLogs = (req, res, next) => {
    const {
        organizationId,
        actorId,
        targetType,
        targetId,
        action,
        startDate,
        endDate,
        page,
        limit,
        sortType,
    } = req.query;

    if (!organizationId?.trim()) {
        throw new ApiError(400, "OrganizationId is required");
    }

    if (!isValidObjectId(organizationId)) {
        throw new ApiError(400, "OrganizationId is invalid");
    }

    if (actorId && !isValidObjectId(actorId)) {
        throw new ApiError(400, "ActorId is invalid");
    }

    if (targetId && !isValidObjectId(targetId)) {
        throw new ApiError(400, "TargetId is invalid");
    }

    if (
        targetType &&
        !TARGET_TYPES.includes(targetType.toUpperCase())
    ) {
        throw new ApiError(400, "TargetType is invalid");
    }

    if (startDate && Number.isNaN(Date.parse(startDate))) {
        throw new ApiError(400, "StartDate is invalid");
    }

    if (endDate && Number.isNaN(Date.parse(endDate))) {
        throw new ApiError(400, "EndDate is invalid");
    }

    if (
        page &&
        (
            Number.isNaN(parseInt(page)) ||
            parseInt(page) < 1
        )
    ) {
        throw new ApiError(400, "Page is invalid");
    }

    if (
        limit &&
        (
            Number.isNaN(parseInt(limit)) ||
            parseInt(limit) < 1
        )
    ) {
        throw new ApiError(400, "Limit is invalid");
    }

    if (
        sortType &&
        !["asc", "desc"].includes(sortType.toLowerCase())
    ) {
        throw new ApiError(400, "SortType is invalid");
    }

    next();
};

const validateActivityLogId = (req, res, next) => {
    const { activityLogId } = req.params;

    if (!activityLogId?.trim()) {
        throw new ApiError(
            400,
            "ActivityLogId is required (not provided)!!"
        );
    }

    if (!isValidObjectId(activityLogId)) {
        throw new ApiError(
            400,
            "ActivityLogId is invalid"
        );
    }

    next();
};

export {
    validateListActivityLogs,
    validateActivityLogId,
};
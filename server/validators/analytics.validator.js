import { isValidObjectId } from "mongoose";

import { ApiError } from "../utils/ApiError.js";

const ANALYTICS_TYPES = [
    "overview",
    "tasks",
    "projects",
    "members",
    "activity",
    "comments",
    "attachments",
    "notifications",
    "invitations",
];

const DATE_RANGES = [
    "today",
    "yesterday",
    "last7days",
    "last30days",
    "last90days",
    "thisMonth",
    "previousMonth",
];

const GROUP_BY = [
    "organization",
    "workspace",
    "project",
    "assignee",
    "label",
    "status",
    "priority",
    "role",
];

const validateAnalyticsQuery = (
    req,
    res,
    next
) => {
    const {
        type,
        dateRange,
        groupBy,
        organizationId,
        workspaceId,
        projectId,
    } = req.query;

    if (
        type &&
        !ANALYTICS_TYPES.includes(type)
    ) {
        throw new ApiError(
            400,
            "Invalid analytics type"
        );
    }

    if (
        dateRange &&
        !DATE_RANGES.includes(dateRange)
    ) {
        throw new ApiError(
            400,
            "Invalid dateRange"
        );
    }

    if (
        groupBy &&
        !GROUP_BY.includes(groupBy)
    ) {
        throw new ApiError(
            400,
            "Invalid groupBy"
        );
    }

    if (
        organizationId &&
        !isValidObjectId(
            organizationId
        )
    ) {
        throw new ApiError(
            400,
            "OrganizationId is invalid"
        );
    }

    if (
        workspaceId &&
        !isValidObjectId(
            workspaceId
        )
    ) {
        throw new ApiError(
            400,
            "WorkspaceId is invalid"
        );
    }

    if (
        projectId &&
        !isValidObjectId(
            projectId
        )
    ) {
        throw new ApiError(
            400,
            "ProjectId is invalid"
        );
    }

    next();
};
const validateAnalyticsPagination = (
    req,
    res,
    next
) => {
    const {
        page = 1,
        limit = 10,
    } = req.query;

    if (
        Number.isNaN(Number(page)) ||
        Number(page) < 1
    ) {
        throw new ApiError(
            400,
            "Page must be greater than 0"
        );
    }

    if (
        Number.isNaN(Number(limit)) ||
        Number(limit) < 1 ||
        Number(limit) > 100
    ) {
        throw new ApiError(
            400,
            "Limit must be between 1 and 100"
        );
    }

    next();
};

const SORT_FIELDS = [
    "createdAt",
    "updatedAt",
    "name",
    "title",
    "status",
    "priority",
];

const SORT_ORDERS = [
    "asc",
    "desc",
];

const validateAnalyticsSorting = (
    req,
    res,
    next
) => {
    const {
        sortBy,
        sortOrder,
    } = req.query;

    if (
        sortBy &&
        !SORT_FIELDS.includes(sortBy)
    ) {
        throw new ApiError(
            400,
            "Invalid sortBy field"
        );
    }

    if (
        sortOrder &&
        !SORT_ORDERS.includes(
            sortOrder
        )
    ) {
        throw new ApiError(
            400,
            "Invalid sortOrder"
        );
    }

    next();
};

export {
    validateAnalyticsQuery,
    validateAnalyticsPagination,
    validateAnalyticsSorting,
};w
// validators/dashboard.validator.js

import { isValidObjectId } from "mongoose";
import { ApiError } from "../utils/ApiError.js";

const DATE_RANGES = [
    "today",
    "yesterday",
    "last7days",
    "last30days",
    "last90days",
    "thisMonth",
    "previousMonth",
];

const validateDashboardDateRange = (req, res, next) => {
    const { dateRange } = req.query;

    if (
        dateRange &&
        !DATE_RANGES.includes(dateRange)
    ) {
        throw new ApiError(
            400,
            "Invalid dateRange"
        );
    }

    next();
};

const validateWorkspaceDashboard = (
    req,
    res,
    next
) => {
    const { workspaceId } = req.params;

    if (!workspaceId?.trim()) {
        throw new ApiError(
            400,
            "WorkspaceId is required (not provided)!!"
        );
    }

    if (!isValidObjectId(workspaceId)) {
        throw new ApiError(
            400,
            "WorkspaceId is invalid"
        );
    }

    next();
};
const validateProjectDashboard = (
    req,
    res,
    next
) => {
    const { projectId } = req.params;

    if (!projectId?.trim()) {
        throw new ApiError(
            400,
            "ProjectId is required (not provided)!!"
        );
    }

    if (!isValidObjectId(projectId)) {
        throw new ApiError(
            400,
            "ProjectId is invalid"
        );
    }

    next();
};

const validateOrganizationDashboard = (
    req,
    res,
    next
) => {
    const { organizationId } = req.params;

    if (
        organizationId &&
        !isValidObjectId(organizationId)
    ) {
        throw new ApiError(
            400,
            "OrganizationId is invalid"
        );
    }

    next();
};

export {
    validateDashboardDateRange,
    validateOrganizationDashboard,
    validateWorkspaceDashboard,
    validateProjectDashboard,
};
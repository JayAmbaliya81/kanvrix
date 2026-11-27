// validators/task.validator.js

import { isValidObjectId } from "mongoose";
import { ApiError } from "../utils/ApiError.js";

const validateCreateTask = (req, res, next) => {
    const {
        organizationId,
        projectId,
        title,
        assigneeId
    } = req.body;

    if ([organizationId, projectId, title].some((field) => field?.trim() === "")) {
        throw new ApiError(400, "All fields are required");
    }

    if (!isValidObjectId(organizationId)) {
        throw new ApiError(400, "OrganizationId is invalid");
    }

    if (!isValidObjectId(projectId)) {
        throw new ApiError(400, "ProjectId is invalid");
    }
    if (assigneeId && !isValidObjectId(assigneeId)) {
        throw new ApiError(400, "AssigneeId is invalid");
    }
    next();
};

const validateUpdateTask = (req, res, next) => {
    const { taskId } = req.params;

    if (!taskId?.trim()) {
        throw new ApiError(400, "TaskId is required (not provided)!!");
    }

    if (!isValidObjectId(taskId)) {
        throw new ApiError(400, "TaskId is not valid!!");
    }

    next();
};

const validateTaskId = (req, res, next) => {
    const { taskId } = req.params;

    if (!taskId?.trim()) {
        throw new ApiError(400, "TaskId is required (not provided)!!");
    }

    if (!isValidObjectId(taskId)) {
        throw new ApiError(400, "TaskId is invalid");
    }

    next();
};

export {
    validateCreateTask,
    validateUpdateTask,
    validateTaskId,
};
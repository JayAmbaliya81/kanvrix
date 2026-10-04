// validators/comment.validator.js

import { isValidObjectId } from "mongoose";
import { ApiError } from "../utils/ApiError.js";

const validateCreateComment = (req, res, next) => {
    const { organizationId, message } = req.body;
    const { taskId } = req.params;

    if ([organizationId, taskId, message].some((field) => field?.trim() === "")) {
        throw new ApiError(400, "All fields are required");
    }

    if (!isValidObjectId(organizationId)) {
        throw new ApiError(400, "OrganizationId is invalid");
    }

    if (!isValidObjectId(taskId)) {
        throw new ApiError(400, "TaskId is invalid");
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
    validateCreateComment,
    validateTaskId,
};
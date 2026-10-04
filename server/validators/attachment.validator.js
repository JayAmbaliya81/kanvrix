import { isValidObjectId } from "mongoose";
import { ApiError } from "../utils/ApiError.js";

const validateUploadAttachment = (req, res, next) => {
    const { organizationId } = req.body;
    const { taskId } = req.params;

    if ([organizationId, taskId].some((field) => field?.trim() === "")) {
        throw new ApiError(400, "All fields are required");
    }

    if (!isValidObjectId(organizationId)) {
        throw new ApiError(400, "OrganizationId is invalid");
    }

    if (!isValidObjectId(taskId)) {
        throw new ApiError(400, "TaskId is invalid");
    }

    if (!req.files || req.files.length === 0) {
        throw new ApiError(400, "At least one attachment is required");
    }

    if (req.files.length > 3) {
        throw new ApiError(400, "Maximum 3 attachments are allowed");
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

const validateAttachmentId = (req, res, next) => {
    const { attachmentId } = req.params;

    if (!attachmentId?.trim()) {
        throw new ApiError(400, "AttachmentId is required (not provided)!!");
    }

    if (!isValidObjectId(attachmentId)) {
        throw new ApiError(400, "AttachmentId is invalid");
    }

    next();
};

export {
    validateUploadAttachment,
    validateTaskId,
    validateAttachmentId,
};
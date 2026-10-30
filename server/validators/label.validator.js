import { isValidObjectId } from "mongoose";
import { ApiError } from "../utils/ApiError.js";

const HEX_COLOR_REGEX = /^#([A-Fa-f0-9]{3}|[A-Fa-f0-9]{6})$/;

const validateCreateLabel = (req, res, next) => {
    const {
        organizationId,
        projectId,
        name,
        color,
        description,
    } = req.body;

    if (
        [organizationId, projectId, name, color].some(
            (field) => field?.trim() === ""
        )
    ) {
        throw new ApiError(400, "All fields are required");
    }

    if (!isValidObjectId(organizationId)) {
        throw new ApiError(400, "OrganizationId is invalid");
    }

    if (!isValidObjectId(projectId)) {
        throw new ApiError(400, "ProjectId is invalid");
    }

    if (name.trim().length < 2 || name.trim().length > 50) {
        throw new ApiError(
            400,
            "Label name must be between 2 and 50 characters"
        );
    }

    if (!HEX_COLOR_REGEX.test(color.trim())) {
        throw new ApiError(400, "Color must be a valid hex value");
    }

    if (
        description &&
        description.trim().length > 250
    ) {
        throw new ApiError(
            400,
            "Description cannot exceed 250 characters"
        );
    }

    next();
};

const validateUpdateLabel = (req, res, next) => {
    const { labelId } = req.params;

    const {
        name,
        color,
        description,
    } = req.body;

    if (!labelId?.trim()) {
        throw new ApiError(
            400,
            "LabelId is required (not provided)!!"
        );
    }

    if (!isValidObjectId(labelId)) {
        throw new ApiError(
            400,
            "LabelId is not valid!!"
        );
    }

    if (
        name !== undefined &&
        (name.trim().length < 2 || name.trim().length > 50)
    ) {
        throw new ApiError(
            400,
            "Label name must be between 2 and 50 characters"
        );
    }

    if (
        color !== undefined &&
        !HEX_COLOR_REGEX.test(color.trim())
    ) {
        throw new ApiError(
            400,
            "Color must be a valid hex value"
        );
    }

    if (
        description !== undefined &&
        description.trim().length > 250
    ) {
        throw new ApiError(
            400,
            "Description cannot exceed 250 characters"
        );
    }

    next();
};

const validateProjectId = (req, res, next) => {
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

const validateLabelId = (req, res, next) => {
    const { labelId } = req.params;

    if (!labelId?.trim()) {
        throw new ApiError(
            400,
            "LabelId is required (not provided)!!"
        );
    }

    if (!isValidObjectId(labelId)) {
        throw new ApiError(
            400,
            "LabelId is invalid"
        );
    }

    next();
};

export {
    validateCreateLabel,
    validateUpdateLabel,
    validateProjectId,
    validateLabelId,
};
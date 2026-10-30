import { isValidObjectId } from "mongoose";

import { ApiError } from "../utils/ApiError.js";

import {
    PERMISSION_ACTIONS,
    PERMISSION_RESOURCES,
} from "../rbac.constants.js";

const validateCreatePermission = (req, res, next) => {
    const {
        resource,
        action,
        name,
        description,
    } = req.body;

    if (
        [resource, action, name].some(
            (field) => field?.trim() === ""
        )
    ) {
        throw new ApiError(
            400,
            "All fields are required"
        );
    }

    if (
        !PERMISSION_RESOURCES.includes(
            resource.toUpperCase()
        )
    ) {
        throw new ApiError(
            400,
            "Resource is invalid"
        );
    }

    if (
        !PERMISSION_ACTIONS.includes(
            action.toUpperCase()
        )
    ) {
        throw new ApiError(
            400,
            "Action is invalid"
        );
    }

    if (
        name.trim().length < 3 ||
        name.trim().length > 100
    ) {
        throw new ApiError(
            400,
            "Permission name must be between 3 and 100 characters"
        );
    }

    if (
        description &&
        description.trim().length > 500
    ) {
        throw new ApiError(
            400,
            "Description cannot exceed 500 characters"
        );
    }

    next();
};

const validateUpdatePermission = (req, res, next) => {
    const { permissionId } = req.params;

    const {
        resource,
        action,
        name,
        description,
    } = req.body;

    if (!permissionId?.trim()) {
        throw new ApiError(
            400,
            "PermissionId is required (not provided)!!"
        );
    }

    if (!isValidObjectId(permissionId)) {
        throw new ApiError(
            400,
            "PermissionId is invalid"
        );
    }

    if (
        resource &&
        !PERMISSION_RESOURCES.includes(
            resource.toUpperCase()
        )
    ) {
        throw new ApiError(
            400,
            "Resource is invalid"
        );
    }

    if (
        action &&
        !PERMISSION_ACTIONS.includes(
            action.toUpperCase()
        )
    ) {
        throw new ApiError(
            400,
            "Action is invalid"
        );
    }

    if (
        name &&
        (
            name.trim().length < 3 ||
            name.trim().length > 100
        )
    ) {
        throw new ApiError(
            400,
            "Permission name must be between 3 and 100 characters"
        );
    }

    if (
        description &&
        description.trim().length > 500
    ) {
        throw new ApiError(
            400,
            "Description cannot exceed 500 characters"
        );
    }

    next();
};

const validatePermissionId = (req, res, next) => {
    const { permissionId } = req.params;

    if (!permissionId?.trim()) {
        throw new ApiError(
            400,
            "PermissionId is required (not provided)!!"
        );
    }

    if (!isValidObjectId(permissionId)) {
        throw new ApiError(
            400,
            "PermissionId is invalid"
        );
    }

    next();
};

export {
    validateCreatePermission,
    validateUpdatePermission,
    validatePermissionId,
};
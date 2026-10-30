import { isValidObjectId } from "mongoose";

import { ApiError } from "../utils/ApiError.js";

import {
    ROLES,
    SCOPES,
} from "../rbac.constants.js";

const validateAssignPermission = (
    req,
    res,
    next
) => {
    const {
        role,
        permissionId,
        scope,
    } = req.body;

    if (
        [role, permissionId, scope].some(
            (field) => field?.trim() === ""
        )
    ) {
        throw new ApiError(
            400,
            "All fields are required"
        );
    }

    if (
        !ROLES.includes(
            role.toUpperCase()
        )
    ) {
        throw new ApiError(
            400,
            "Role is invalid"
        );
    }

    if (!isValidObjectId(permissionId)) {
        throw new ApiError(
            400,
            "PermissionId is invalid"
        );
    }

    if (
        !SCOPES.includes(
            scope.toUpperCase()
        )
    ) {
        throw new ApiError(
            400,
            "Scope is invalid"
        );
    }

    next();
};

const validateRole = (
    req,
    res,
    next
) => {
    const { role } = req.params;

    if (!role?.trim()) {
        throw new ApiError(
            400,
            "Role is required (not provided)!!"
        );
    }

    if (
        !ROLES.includes(
            role.toUpperCase()
        )
    ) {
        throw new ApiError(
            400,
            "Role is invalid"
        );
    }

    next();
};

const validateUpdateScope = (
    req,
    res,
    next
) => {
    const {
        permissionId,
        scope,
    } = req.body;

    if (!permissionId?.trim()) {
        throw new ApiError(
            400,
            "PermissionId is required"
        );
    }

    if (!isValidObjectId(permissionId)) {
        throw new ApiError(
            400,
            "PermissionId is invalid"
        );
    }

    if (
        !scope?.trim()
    ) {
        throw new ApiError(
            400,
            "Scope is required"
        );
    }

    if (
        !SCOPES.includes(
            scope.toUpperCase()
        )
    ) {
        throw new ApiError(
            400,
            "Scope is invalid"
        );
    }

    next();
};

export {
    validateAssignPermission,
    validateRole,
    validateUpdateScope,
};
import { isValidObjectId } from "mongoose";
import validator from "validator";

import { ApiError } from "../utils/ApiError.js";

const ROLES = [
    "OWNER",
    "ADMIN",
    "MANAGER",
    "MEMBER",
    "VIEWER",
];

const STATUS = [
    "PENDING",
    "ACCEPTED",
    "DECLINED",
    "EXPIRED",
    "CANCELLED",
];

const validateCreateInvitation = (req, res, next) => {
    const {
        organizationId,
        workspaceId,
        teamId,
        email,
        role,
        expiresAt,
    } = req.body;

    if (!organizationId?.trim()) {
        throw new ApiError(
            400,
            "OrganizationId is required"
        );
    }

    if (!isValidObjectId(organizationId)) {
        throw new ApiError(
            400,
            "OrganizationId is invalid"
        );
    }

    if (
        workspaceId &&
        !isValidObjectId(workspaceId)
    ) {
        throw new ApiError(
            400,
            "WorkspaceId is invalid"
        );
    }

    if (
        teamId &&
        !isValidObjectId(teamId)
    ) {
        throw new ApiError(
            400,
            "TeamId is invalid"
        );
    }

    if (!email?.trim()) {
        throw new ApiError(
            400,
            "Email is required"
        );
    }

    if (!validator.isEmail(email.trim())) {
        throw new ApiError(
            400,
            "Email is invalid"
        );
    }

    if (email.trim().length > 254) {
        throw new ApiError(
            400,
            "Email is too long"
        );
    }

    if (!role?.trim()) {
        throw new ApiError(
            400,
            "Role is required"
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

    if (!expiresAt) {
        throw new ApiError(
            400,
            "ExpiresAt is required"
        );
    }

    if (
        Number.isNaN(
            Date.parse(expiresAt)
        )
    ) {
        throw new ApiError(
            400,
            "ExpiresAt is invalid"
        );
    }

    if (
        new Date(expiresAt) <= new Date()
    ) {
        throw new ApiError(
            400,
            "ExpiresAt must be a future date"
        );
    }

    next();
};

const validateInvitationId = (req, res, next) => {
    const { invitationId } = req.params;

    if (!invitationId?.trim()) {
        throw new ApiError(
            400,
            "InvitationId is required"
        );
    }

    if (!isValidObjectId(invitationId)) {
        throw new ApiError(
            400,
            "InvitationId is invalid"
        );
    }

    next();
};

const validateInvitationToken = (req, res, next) => {
    const { token } = req.params;

    if (!token?.trim()) {
        throw new ApiError(
            400,
            "Invitation token is required"
        );
    }

    next();
};

const validateListInvitations = (req, res, next) => {
    const {
        organizationId,
        workspaceId,
        teamId,
        role,
        status,
        email,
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
        workspaceId &&
        !isValidObjectId(workspaceId)
    ) {
        throw new ApiError(
            400,
            "WorkspaceId is invalid"
        );
    }

    if (
        teamId &&
        !isValidObjectId(teamId)
    ) {
        throw new ApiError(
            400,
            "TeamId is invalid"
        );
    }

    if (
        role &&
        !ROLES.includes(
            role.toUpperCase()
        )
    ) {
        throw new ApiError(
            400,
            "Role is invalid"
        );
    }

    if (
        status &&
        !STATUS.includes(
            status.toUpperCase()
        )
    ) {
        throw new ApiError(
            400,
            "Status is invalid"
        );
    }

    if (
        email &&
        !validator.isEmail(email.trim())
    ) {
        throw new ApiError(
            400,
            "Email is invalid"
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

export {
    validateCreateInvitation,
    validateInvitationId,
    validateInvitationToken,
    validateListInvitations,
};
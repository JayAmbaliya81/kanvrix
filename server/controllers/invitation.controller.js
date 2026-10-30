import crypto from "crypto";

import { Invitation } from "../models/invitation.model.js";
import { Organization } from "../models/organization.model.js";
import { Workspace } from "../models/workspace.model.js";
import { Team } from "../models/team.model.js";

import {
    ApiError,
    ApiResponse,
    asyncHandler,
} from "../utils/index.js";

const authorizeInvitationManagement = (user) => {
    if (
        ![
            "SUPER_ADMIN",
            "OWNER",
            "ADMIN",
            "MANAGER",
            "PROJECT_MANAGER",
        ].includes(user.role)
    ) {
        throw new ApiError(
            403,
            "Unauthorized access"
        );
    }
};

const listInvitations = asyncHandler(async (req, res) => {
    authorizeInvitationManagement(req.user);

    const {
        organizationId,
        workspaceId,
        teamId,
        role,
        status,
        email,
        page = 1,
        limit = 20,
        sortType = "desc",
    } = req.query;

    const match = {};

    if (organizationId) {
        match.organizationId = organizationId;
    }

    if (workspaceId) {
        match.workspaceId = workspaceId;
    }

    if (teamId) {
        match.teamId = teamId;
    }

    if (role) {
        match.role = role.toUpperCase();
    }

    if (status) {
        match.status = status.toUpperCase();
    }

    if (email) {
        match.email = {
            $regex: email,
            $options: "i",
        };
    }

    const limitValue = Math.min(
        parseInt(limit),
        50
    );

    const invitations = await Invitation.find(match)
        .sort({
            createdAt:
                sortType === "asc"
                    ? 1
                    : -1,
        })
        .skip(
            (parseInt(page) - 1) *
                limitValue
        )
        .limit(limitValue)
        .lean();

    const totalDocs =
        await Invitation.countDocuments(
            match
        );

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                {
                    docs: invitations,
                    totalDocs,
                    page: parseInt(page),
                    limit: limitValue,
                },
                "Invitations fetched successfully"
            )
        );
});

const findInvitation = asyncHandler(async (req, res) => {
    authorizeInvitationManagement(req.user);

    const { invitationId } = req.params;

    const invitation =
        await Invitation.findById(
            invitationId
        ).lean();

    if (!invitation) {
        throw new ApiError(
            404,
            "Invitation does not exists"
        );
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                invitation,
                "Invitation fetched successfully"
            )
        );
});
const createInvitation = asyncHandler(async (req, res) => {
    authorizeInvitationManagement(req.user);

    const {
        organizationId,
        workspaceId,
        teamId,
        email,
        role,
        expiresAt,
    } = req.body;

    const organization =
        await Organization.findById(
            organizationId
        );

    if (!organization) {
        throw new ApiError(
            404,
            "Organization does not exists"
        );
    }

    if (workspaceId) {
        const workspace =
            await Workspace.findById(
                workspaceId
            );

        if (!workspace) {
            throw new ApiError(
                404,
                "Workspace does not exists"
            );
        }
    }

    if (teamId) {
        const team =
            await Team.findById(teamId);

        if (!team) {
            throw new ApiError(
                404,
                "Team does not exists"
            );
        }
    }

    const existingInvitation =
        await Invitation.findOne({
            organizationId,
            workspaceId: workspaceId || null,
            email: email.toLowerCase(),
            status: "PENDING",
        });

    if (existingInvitation) {
        throw new ApiError(
            409,
            "Pending invitation already exists"
        );
    }

    const token = crypto
        .randomBytes(32)
        .toString("hex");

    const invitation =
        await Invitation.create({
            organizationId,
            workspaceId,
            teamId,
            invitedBy: req.user._id,
            email: email.toLowerCase(),
            role: role.toUpperCase(),
            token,
            expiresAt,
        });

    return res
        .status(201)
        .json(
            new ApiResponse(
                201,
                invitation,
                "Invitation created successfully"
            )
        );
});

const acceptInvitation = asyncHandler(async (req, res) => {
    const { token } = req.params;

    const invitation =
        await Invitation.findByToken(
            token
        );

    if (!invitation) {
        throw new ApiError(
            404,
            "Invitation does not exists"
        );
    }

    if (
        invitation.email !==
        req.user.email
    ) {
        throw new ApiError(
            403,
            "Unauthorized access"
        );
    }

    if (
        invitation.expiresAt <
        new Date()
    ) {
        throw new ApiError(
            400,
            "Invitation has expired"
        );
    }

    await invitation.accept();

    req.user.organizationId =
        invitation.organizationId;

    await req.user.save();

    if (invitation.teamId) {
        const team =
            await Team.findById(
                invitation.teamId
            );

        if (team) {
            await team.addMember(
                req.user._id
            );
        }
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                invitation,
                "Invitation accepted successfully"
            )
        );
});
const declineInvitation = asyncHandler(async (req, res) => {
    const { token } = req.params;

    const invitation =
        await Invitation.findByToken(
            token
        );

    if (!invitation) {
        throw new ApiError(
            404,
            "Invitation does not exists"
        );
    }

    if (
        invitation.email !==
        req.user.email
    ) {
        throw new ApiError(
            403,
            "Unauthorized access"
        );
    }

    await invitation.decline();

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                invitation,
                "Invitation declined successfully"
            )
        );
});

const resendInvitation = asyncHandler(async (req, res) => {
    authorizeInvitationManagement(req.user);

    const { invitationId } = req.params;

    const invitation =
        await Invitation.findById(
            invitationId
        );

    if (!invitation) {
        throw new ApiError(
            404,
            "Invitation does not exists"
        );
    }

    if (
        invitation.status !==
        "PENDING"
    ) {
        throw new ApiError(
            400,
            "Only pending invitations can be resent"
        );
    }

    invitation.expiresAt =
        new Date(
            Date.now() +
            7 * 24 * 60 * 60 * 1000
        );

    await invitation.save();

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                invitation,
                "Invitation resent successfully"
            )
        );
});

const cancelInvitation = asyncHandler(async (req, res) => {
    const { invitationId } = req.params;

    const invitation =
        await Invitation.findById(
            invitationId
        );

    if (!invitation) {
        throw new ApiError(
            404,
            "Invitation does not exists"
        );
    }

    if (
        invitation.email !==
        req.user.email
    ) {
        throw new ApiError(
            403,
            "Unauthorized access"
        );
    }

    invitation.status =
        "CANCELLED";

    await invitation.save();

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                invitation,
                "Invitation cancelled successfully"
            )
        );
});

const deleteInvitation = asyncHandler(async (req, res) => {
    authorizeInvitationManagement(req.user);

    const { invitationId } = req.params;

    const invitation =
        await Invitation.findById(
            invitationId
        );

    if (!invitation) {
        throw new ApiError(
            404,
            "Invitation does not exists"
        );
    }

    const deletedInvitation =
        await Invitation.findByIdAndDelete(
            invitationId
        ).lean();

    if (!deletedInvitation) {
        throw new ApiError(
            500,
            "Something went wrong while deleting invitation"
        );
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                deletedInvitation,
                "Invitation deleted successfully"
            )
        );
});

export {
    listInvitations,
    findInvitation,
    createInvitation,
    acceptInvitation,
    declineInvitation,
    resendInvitation,
    cancelInvitation,
    deleteInvitation,
};
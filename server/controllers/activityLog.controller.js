import mongoose from "mongoose";

import { ActivityLog } from "../models/activityLog.model.js";
import { Organization } from "../models/organization.model.js";

import {
    ApiError,
    ApiResponse,
    asyncHandler,
} from "../utils/index.js";

const listActivityLogs = asyncHandler(async (req, res) => {
    const {
        organizationId,
        actorId,
        targetType,
        targetId,
        action,
        startDate,
        endDate,
        page = 1,
        limit = 20,
        sortType = "desc",
    } = req.query;

    const organization = await Organization.findById(
        organizationId
    );

    if (!organization) {
        throw new ApiError(
            404,
            "Organization does not exists"
        );
    }

    if (
        ![
            "SUPER_ADMIN",
            "OWNER",
            "PROJECT_MANAGER",
        ].includes(req.user.role)
    ) {
        throw new ApiError(
            403,
            "Unauthorized access"
        );
    }

    const limitValue = Math.min(
        parseInt(limit),
        50
    );

    const sortOrder =
        sortType === "asc"
            ? 1
            : -1;

    const matchStage = {
        organizationId:
            new mongoose.Types.ObjectId(
                organizationId
            ),
    };

    if (actorId) {
        matchStage.actorId =
            new mongoose.Types.ObjectId(
                actorId
            );
    }

    if (targetType) {
        matchStage.targetType =
            targetType.toUpperCase();
    }

    if (targetId) {
        matchStage.targetId =
            new mongoose.Types.ObjectId(
                targetId
            );
    }

    if (action) {
        matchStage.action =
            action.toUpperCase();
    }

    if (startDate || endDate) {
        matchStage.createdAt = {};

        if (startDate) {
            matchStage.createdAt.$gte =
                new Date(startDate);
        }

        if (endDate) {
            matchStage.createdAt.$lte =
                new Date(endDate);
        }
    }

    const ActivityLogs =
        ActivityLog.aggregate([
            {
                $match: matchStage,
            },
            {
                $lookup: {
                    from: "users",
                    localField: "actorId",
                    foreignField: "_id",
                    as: "actor",
                    pipeline: [
                        {
                            $project: {
                                name: 1,
                                email: 1,
                                avatarUrl: 1,
                            },
                        },
                    ],
                },
            },
            {
                $addFields: {
                    actor: {
                        $first: "$actor",
                    },
                },
            },
            {
                $sort: {
                    createdAt:
                        sortOrder,
                },
            },
        ]);

    const options = {
        page: parseInt(page),
        limit: limitValue,
    };

    const activityLogs =
        await ActivityLog.aggregatePaginate(
            ActivityLogs,
            options
        );

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                activityLogs,
                "Activity logs fetched successfully"
            )
        );
});
const findActivityLog = asyncHandler(async (req, res) => {
    const { activityLogId } = req.params;

    if (
        ![
            "SUPER_ADMIN",
            "OWNER",
            "PROJECT_MANAGER",
        ].includes(req.user.role)
    ) {
        throw new ApiError(
            403,
            "Unauthorized access"
        );
    }

    const activityLog = await ActivityLog.aggregate([
        {
            $match: {
                _id: new mongoose.Types.ObjectId(
                    activityLogId
                ),
            },
        },
        {
            $lookup: {
                from: "users",
                localField: "actorId",
                foreignField: "_id",
                as: "actor",
                pipeline: [
                    {
                        $project: {
                            name: 1,
                            email: 1,
                            avatarUrl: 1,
                        },
                    },
                ],
            },
        },
        {
            $addFields: {
                actor: {
                    $first: "$actor",
                },
            },
        },
    ]);

    if (!activityLog.length) {
        throw new ApiError(
            404,
            "Activity log does not exists"
        );
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                activityLog[0],
                "Activity log fetched successfully"
            )
        );
});

export {
    listActivityLogs,
    findActivityLog,
};
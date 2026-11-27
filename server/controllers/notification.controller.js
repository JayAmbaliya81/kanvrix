import mongoose from "mongoose";

import { Notification } from "../models/notification.model.js";
import { Project } from "../models/project.model.js";

import {
    ApiError,
    ApiResponse,
    asyncHandler,
} from "../utils/index.js";

const authorizeNotificationAccess = async (
    notification,
    user
) => {
    if (user.role === "SUPER_ADMIN") {
        return;
    }

    if (user.role === "MEMBER") {
        if (!notification.userId.equals(user._id)) {
            throw new ApiError(
                403,
                "Unauthorized access"
            );
        }

        return;
    }

    if (user.role === "OWNER") {
        if (!notification.organizationId.equals(user.organizationId)) {
            throw new ApiError(
                403,
                "Unauthorized access"
            );
        }

        return;
    }

    if (user.role === "PROJECT_MANAGER") {
        const project = await Project.findOne({
            _id: notification.projectId,
            managerId: user._id,
            archived: false,
        }).select("_id");

        if (!project) {
            throw new ApiError(
                403,
                "Unauthorized access"
            );
        }

        return;
    }

    throw new ApiError(
        403,
        "Unauthorized access"
    );
};

const listNotifications = asyncHandler(async (req, res) => {
    const {
        organizationId,
        senderId,
        entityId,
        entityType,
        type,
        isRead,
        startDate,
        endDate,
        page = 1,
        limit = 20,
        sortType = "desc",
    } = req.query;

    const limitValue = Math.min(
        parseInt(limit),
        50
    );

    const sortOrder =
        sortType === "asc"
            ? 1
            : -1;

    const matchStage = {};

    if (req.user.role === "SUPER_ADMIN") {
        if (organizationId) {
            matchStage.organizationId =
                new mongoose.Types.ObjectId(
                    organizationId
                );
        }
    }
    else if (req.user.role === "OWNER") {
        if (!req.user.organizationId) {
            throw new ApiError(
                403,
                "User has no organization assigned"
            );
        }

        matchStage.organizationId =
            new mongoose.Types.ObjectId(
                req.user.organizationId
            );
    } else if (
        req.user.role === "PROJECT_MANAGER" ||
        req.user.role === "MEMBER"
    ) {
        matchStage.userId =
            new mongoose.Types.ObjectId(
                req.user._id
            );
    } else {
        throw new ApiError(
            403,
            "Unauthorized access"
        );
    }

    if (senderId) {
        matchStage.senderId =
            new mongoose.Types.ObjectId(
                senderId
            );
    }

    if (entityId) {
        matchStage.entityId =
            new mongoose.Types.ObjectId(
                entityId
            );
    }

    if (entityType) {
        matchStage.entityType =
            entityType.toUpperCase();
    }

    if (type) {
        matchStage.type =
            type.toUpperCase();
    }

    if (isRead !== undefined) {
        matchStage.isRead =
            isRead === "true";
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

    const aggregate =
        Notification.aggregate([
            {
                $match: matchStage,
            },
            {
                $lookup: {
                    from: "users",
                    localField: "senderId",
                    foreignField: "_id",
                    as: "sender",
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
                    sender: {
                        $first: "$sender",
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

    const notifications =
        await Notification.aggregatePaginate(
            aggregate,
            options
        );

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                notifications,
                "Notifications fetched successfully"
            )
        );
});
const findNotification = asyncHandler(async (req, res) => {
    const { notificationId } = req.params;

    const notification = await Notification.findById(
        notificationId
    )
        .populate("senderId", "name email avatarUrl")
        .lean();

    if (!notification) {
        throw new ApiError(
            404,
            "Notification does not exists"
        );
    }

    await authorizeNotificationAccess(
        notification,
        req.user
    )

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                notification,
                "Notification fetched successfully"
            )
        );
});

const markNotificationAsRead = asyncHandler(async (req, res) => {
    const { notificationId } = req.params;

    const notification = await Notification.findById(
        notificationId
    );

    if (!notification) {
        throw new ApiError(
            404,
            "Notification does not exists"
        );
    }

    await authorizeNotificationAccess(
        notification,
        req.user
    )

    await notification.markAsRead();

    const updatedNotification =
        await Notification.findById(notificationId)
            .populate(
                "senderId",
                "name email avatarUrl"
            )
            .lean();

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                updatedNotification,
                "Notification marked as read successfully"
            )
        );
});
const markNotificationAsUnread = asyncHandler(async (req, res) => {
    const { notificationId } = req.params;

    const notification = await Notification.findById(
        notificationId
    );

    if (!notification) {
        throw new ApiError(
            404,
            "Notification does not exists"
        );
    }

    await authorizeNotificationAccess(
        notification,
        req.user
    );
    await notification.markAsUnread();

    const updatedNotification =
        await Notification.findById(notificationId)
            .populate(
                "senderId",
                "name email avatarUrl"
            )
            .lean();

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                updatedNotification,
                "Notification marked as unread successfully"
            )
        );
});

const markAllNotificationsAsRead = asyncHandler(async (req, res) => {

    const notifications = await Notification.find({
        userId: req.user._id,
        isRead: false,
    });

    for (const notification of notifications) {
        await notification.markAsRead();
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                {},
                "All notifications marked as read successfully"
            )
        );
});
const deleteNotification = asyncHandler(async (req, res) => {
    const { notificationId } = req.params;

    const notification = await Notification.findById(
        notificationId
    );

    if (!notification) {
        throw new ApiError(
            404,
            "Notification does not exists"
        );
    }

    await authorizeNotificationAccess(
        notification,
        req.user
    );

    const deletedNotification =
        await Notification.findByIdAndDelete(
            notificationId
        ).lean();

    if (!deletedNotification) {
        throw new ApiError(
            500,
            "Something went wrong while deleting notification"
        );
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                deletedNotification,
                "Notification deleted successfully"
            )
        );
});

const deleteAllNotifications = asyncHandler(async (req, res) => {

    const deletedNotifications =
        await Notification.deleteMany({
            userId: req.user._id,
        });

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                deletedNotifications,
                "All notifications deleted successfully"
            )
        );
});

export {
    listNotifications,
    findNotification,
    markNotificationAsRead,
    markNotificationAsUnread,
    markAllNotificationsAsRead,
    deleteNotification,
    deleteAllNotifications,
};
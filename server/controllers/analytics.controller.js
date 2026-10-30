import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

import { Workspace } from "../models/workspace.model.js";
import { Project } from "../models/project.model.js";
import { User } from "../models/user.model.js";
import { Task } from "../models/task.model.js";
import { Invitation } from "../models/invitation.model.js";
import { Notification } from "../models/notification.model.js";
import { Comment } from "../models/comment.model.js";
import { Attachment } from "../models/attachment.model.js";
import { ActivityLog } from "../models/activityLog.model.js";

const getDateFilter = (dateRange) => {
    const now = new Date();

    let startDate;
    let endDate = new Date(now);

    switch (dateRange) {
        case "today":
            startDate = new Date(
                now.getFullYear(),
                now.getMonth(),
                now.getDate()
            );
            break;

        case "yesterday":
            startDate = new Date(
                now.getFullYear(),
                now.getMonth(),
                now.getDate() - 1
            );

            endDate = new Date(
                now.getFullYear(),
                now.getMonth(),
                now.getDate()
            );
            break;

        case "last7days":
            startDate = new Date(now);
            startDate.setDate(now.getDate() - 7);
            break;

        case "last30days":
            startDate = new Date(now);
            startDate.setDate(now.getDate() - 30);
            break;

        case "last90days":
            startDate = new Date(now);
            startDate.setDate(now.getDate() - 90);
            break;

        case "thisMonth":
            startDate = new Date(
                now.getFullYear(),
                now.getMonth(),
                1
            );
            break;

        case "previousMonth":
            startDate = new Date(
                now.getFullYear(),
                now.getMonth() - 1,
                1
            );

            endDate = new Date(
                now.getFullYear(),
                now.getMonth(),
                1
            );
            break;

        default:
            return {};
    }

    return {
        createdAt: {
            $gte: startDate,
            $lte: endDate,
        },
    };
};

const buildScopeFilter = (req) => {
    const filter = {};

    if (req.query.organizationId) {
        filter.organizationId =
            req.query.organizationId;
    }

    if (req.query.workspaceId) {
        filter.workspaceId =
            req.query.workspaceId;
    }

    if (req.query.projectId) {
        filter.projectId =
            req.query.projectId;
    }

    return filter;
};

const getOverviewAnalytics =
    async (req) => {
        const dateFilter =
            getDateFilter(
                req.query.dateRange
            );

        const scopeFilter =
            buildScopeFilter(req);

        const [
            totalWorkspaces,
            totalProjects,
            totalMembers,
            totalTasks,
            totalComments,
            totalAttachments,
            unreadNotifications,
            openInvitations,
        ] = await Promise.all([
            Workspace.countDocuments({
                ...scopeFilter,
                archived: false,
                ...dateFilter,
            }),

            Project.countDocuments({
                ...scopeFilter,
                archived: false,
                ...dateFilter,
            }),

            User.countDocuments({
                ...scopeFilter,
                archived: false,
                ...dateFilter,
            }),

            Task.countDocuments({
                ...scopeFilter,
                archived: false,
                ...dateFilter,
            }),

            Comment.countDocuments({
                ...scopeFilter,
                archived: false,
                ...dateFilter,
            }),

            Attachment.countDocuments({
                ...scopeFilter,
            }),

            Notification.countDocuments({
                ...scopeFilter,
                isRead: false,
            }),

            Invitation.countDocuments({
                ...scopeFilter,
                status: "PENDING",
            }),
        ]);

        return {
            totalWorkspaces,
            totalProjects,
            totalMembers,
            totalTasks,
            totalComments,
            totalAttachments,
            unreadNotifications,
            openInvitations,
        };
    };
const getTaskAnalytics =
    async (req) => {
        const dateFilter =
            getDateFilter(
                req.query.dateRange
            );

        const scopeFilter =
            buildScopeFilter(req);

        const matchStage = {
            archived: false,
            ...scopeFilter,
            ...dateFilter,
        };

        const [
            statusDistribution,
            priorityDistribution,
            taskTrend,
            completionStats,
        ] = await Promise.all([
            Task.aggregate([
                {
                    $match: matchStage,
                },
                {
                    $group: {
                        _id: "$status",
                        count: {
                            $sum: 1,
                        },
                    },
                },
                {
                    $sort: {
                        _id: 1,
                    },
                },
            ]),

            Task.aggregate([
                {
                    $match: matchStage,
                },
                {
                    $group: {
                        _id: "$priority",
                        count: {
                            $sum: 1,
                        },
                    },
                },
                {
                    $sort: {
                        _id: 1,
                    },
                },
            ]),

            Task.aggregate([
                {
                    $match: matchStage,
                },
                {
                    $group: {
                        _id: {
                            year: {
                                $year: "$createdAt",
                            },
                            month: {
                                $month: "$createdAt",
                            },
                            day: {
                                $dayOfMonth:
                                    "$createdAt",
                            },
                        },
                        count: {
                            $sum: 1,
                        },
                    },
                },
                {
                    $sort: {
                        "_id.year": 1,
                        "_id.month": 1,
                        "_id.day": 1,
                    },
                },
            ]),

            Task.aggregate([
                {
                    $match: matchStage,
                },
                {
                    $group: {
                        _id: null,
                        total: {
                            $sum: 1,
                        },
                        completed: {
                            $sum: {
                                $cond: [
                                    {
                                        $eq: [
                                            "$status",
                                            "DONE",
                                        ],
                                    },
                                    1,
                                    0,
                                ],
                            },
                        },
                    },
                },
                {
                    $project: {
                        _id: 0,
                        total: 1,
                        completed: 1,
                        completionRate: {
                            $cond: [
                                {
                                    $eq: [
                                        "$total",
                                        0,
                                    ],
                                },
                                0,
                                {
                                    $multiply: [
                                        {
                                            $divide: [
                                                "$completed",
                                                "$total",
                                            ],
                                        },
                                        100,
                                    ],
                                },
                            ],
                        },
                    },
                },
            ]),
        ]);

        return {
            statusDistribution,
            priorityDistribution,
            taskTrend,
            completion:
                completionStats[0] || {
                    total: 0,
                    completed: 0,
                    completionRate: 0,
                },
        };
    };
const getProjectAnalytics =
    async (req) => {
        const dateFilter =
            getDateFilter(
                req.query.dateRange
            );

        const scopeFilter =
            buildScopeFilter(req);

        const [
            totalProjects,
            activeProjects,
            archivedProjects,
            projectTrend,
        ] = await Promise.all([
            Project.countDocuments({
                ...scopeFilter,
                archived: false,
            }),

            Project.countDocuments({
                ...scopeFilter,
                archived: false,
                status: "ACTIVE",
            }),

            Project.countDocuments({
                ...scopeFilter,
                archived: true,
            }),

            Project.aggregate([
                {
                    $match: {
                        ...scopeFilter,
                        archived: false,
                        ...dateFilter,
                    },
                },
                {
                    $group: {
                        _id: {
                            year: {
                                $year: "$createdAt",
                            },
                            month: {
                                $month: "$createdAt",
                            },
                            day: {
                                $dayOfMonth:
                                    "$createdAt",
                            },
                        },
                        count: {
                            $sum: 1,
                        },
                    },
                },
                {
                    $sort: {
                        "_id.year": 1,
                        "_id.month": 1,
                        "_id.day": 1,
                    },
                },
            ]),
        ]);

        return {
            totalProjects,
            activeProjects,
            archivedProjects,
            trend: projectTrend,
        };
    };

const getMemberAnalytics =
    async (req) => {
        const dateFilter =
            getDateFilter(
                req.query.dateRange
            );

        const scopeFilter =
            buildScopeFilter(req);

        const [
            roleDistribution,
            memberTrend,
        ] = await Promise.all([
            User.aggregate([
                {
                    $match: {
                        archived: false,
                        ...scopeFilter,
                    },
                },
                {
                    $group: {
                        _id: "$role",
                        count: {
                            $sum: 1,
                        },
                    },
                },
                {
                    $sort: {
                        _id: 1,
                    },
                },
            ]),

            User.aggregate([
                {
                    $match: {
                        archived: false,
                        ...scopeFilter,
                        ...dateFilter,
                    },
                },
                {
                    $group: {
                        _id: {
                            year: {
                                $year: "$createdAt",
                            },
                            month: {
                                $month: "$createdAt",
                            },
                            day: {
                                $dayOfMonth:
                                    "$createdAt",
                            },
                        },
                        count: {
                            $sum: 1,
                        },
                    },
                },
                {
                    $sort: {
                        "_id.year": 1,
                        "_id.month": 1,
                        "_id.day": 1,
                    },
                },
            ]),
        ]);

        return {
            roleDistribution,
            memberTrend,
        };
    };
const getActivityAnalytics =
    async (req) => {
        const dateFilter =
            getDateFilter(
                req.query.dateRange
            );

        const scopeFilter =
            buildScopeFilter(req);

        const activityTimeline =
            await ActivityLog.aggregate([
                {
                    $match: {
                        ...scopeFilter,
                        ...dateFilter,
                    },
                },
                {
                    $group: {
                        _id: "$action",
                        count: {
                            $sum: 1,
                        },
                    },
                },
                {
                    $sort: {
                        count: -1,
                    },
                },
            ]);

        return {
            activityTimeline,
        };
    };

const getCommentAnalytics =
    async (req) => {
        const dateFilter =
            getDateFilter(
                req.query.dateRange
            );

        const scopeFilter =
            buildScopeFilter(req);

        const comments =
            await Comment.aggregate([
                {
                    $match: {
                        archived: false,
                        ...scopeFilter,
                        ...dateFilter,
                    },
                },
                {
                    $group: {
                        _id: "$authorId",
                        totalComments: {
                            $sum: 1,
                        },
                    },
                },
                {
                    $sort: {
                        totalComments: -1,
                    },
                },
            ]);

        return {
            comments,
        };
    };

const getAttachmentAnalytics =
    async (req) => {
        const dateFilter =
            getDateFilter(
                req.query.dateRange
            );

        const scopeFilter =
            buildScopeFilter(req);

        const attachments =
            await Attachment.aggregate([
                {
                    $match: {
                        ...scopeFilter,
                        ...dateFilter,
                    },
                },
                {
                    $group: {
                        _id: "$uploadedBy",
                        totalUploads: {
                            $sum: 1,
                        },
                    },
                },
                {
                    $sort: {
                        totalUploads: -1,
                    },
                },
            ]);

        return {
            attachments,
        };
    };

const getNotificationAnalytics =
    async (req) => {
        const dateFilter =
            getDateFilter(
                req.query.dateRange
            );

        const scopeFilter =
            buildScopeFilter(req);

        const notificationTypes =
            await Notification.aggregate([
                {
                    $match: {
                        ...scopeFilter,
                        ...dateFilter,
                    },
                },
                {
                    $group: {
                        _id: "$type",
                        count: {
                            $sum: 1,
                        },
                    },
                },
                {
                    $sort: {
                        count: -1,
                    },
                },
            ]);

        return {
            notificationTypes,
        };
    };

const getInvitationAnalytics =
    async (req) => {
        const dateFilter =
            getDateFilter(
                req.query.dateRange
            );

        const scopeFilter =
            buildScopeFilter(req);

        const invitationStatus =
            await Invitation.aggregate([
                {
                    $match: {
                        ...scopeFilter,
                        ...dateFilter,
                    },
                },
                {
                    $group: {
                        _id: "$status",
                        count: {
                            $sum: 1,
                        },
                    },
                },
                {
                    $sort: {
                        count: -1,
                    },
                },
            ]);

        return {
            invitationStatus,
        };
    };

const getAnalytics =
    asyncHandler(async (req, res) => {
        const { type = "overview" } =
            req.query;

        let analytics;

        switch (type) {
            case "overview":
                analytics =
                    await getOverviewAnalytics(
                        req
                    );
                break;

            case "tasks":
                analytics =
                    await getTaskAnalytics(
                        req
                    );
                break;

            case "projects":
                analytics =
                    await getProjectAnalytics(
                        req
                    );
                break;

            case "members":
                analytics =
                    await getMemberAnalytics(
                        req
                    );
                break;

            case "activity":
                analytics =
                    await getActivityAnalytics(
                        req
                    );
                break;

            case "comments":
                analytics =
                    await getCommentAnalytics(
                        req
                    );
                break;

            case "attachments":
                analytics =
                    await getAttachmentAnalytics(
                        req
                    );
                break;

            case "notifications":
                analytics =
                    await getNotificationAnalytics(
                        req
                    );
                break;

            case "invitations":
                analytics =
                    await getInvitationAnalytics(
                        req
                    );
                break;

            default:
                analytics =
                    await getOverviewAnalytics(
                        req
                    );
        }

        return res.status(200).json(
            new ApiResponse(
                200,
                analytics,
                "Analytics fetched successfully."
            )
        );
    });

export {
    getAnalytics,
};
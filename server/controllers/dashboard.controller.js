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

const getDateRange = (dateRange) => {
    const now = new Date();

    let startDate = null;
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
const getTodayDateFilter = () => ({
    dueDate: {
        $gte: new Date(
            new Date().setHours(
                0,
                0,
                0,
                0
            )
        ),
        $lt: new Date(
            new Date().setHours(
                23,
                59,
                59,
                999
            )
        ),
    },
});

const getOverdueTaskFilter = () => ({
    dueDate: {
        $lt: new Date(),
    },
    status: {
        $ne: "DONE",
    },
});

const getOrganizationDashboard =
    asyncHandler(async (req, res) => {
        const { organizationId } =
            req.user.authContext;

        const dateFilter = getDateRange(
            req.query.dateRange
        );

        const [
            totalWorkspaces,
            totalProjects,
            totalMembers,
            totalTasks,
            completedTasks,
            overdueTasks,
            todayTasks,
            openInvitations,
            unreadNotifications,
            totalComments,
            totalAttachments,
        ] = await Promise.all([
            Workspace.countDocuments({
                organizationId,
                archived: false,
            }),

            Project.countDocuments({
                organizationId,
                archived: false,
            }),

            User.countDocuments({
                organizationId,
                archived: false,
            }),

            Task.countDocuments({
                organizationId,
                archived: false,
                ...dateFilter,
            }),

            Task.countDocuments({
                organizationId,
                archived: false,
                status: "DONE",
                ...dateFilter,
            }),

            Task.countDocuments({
                organizationId,
                archived: false,
                ...getOverdueTaskFilter(),
            }),

            Task.countDocuments({
                organizationId,
                archived: false,
                ...getTodayDateFilter(),
            }),

            Invitation.countDocuments({
                organizationId,
                status: "PENDING",
            }),

            Notification.countDocuments({
                organizationId,
                read: false,
            }),

            Comment.countDocuments({
                organizationId,
                archived: false,
            }),

            Attachment.countDocuments({
                organizationId,
                archived: false,
            }),
        ]);

        return res.status(200).json(
            new ApiResponse(
                200,
                {
                    totalWorkspaces,
                    totalProjects,
                    totalMembers,
                    totalTasks,
                    completedTasks,
                    overdueTasks,
                    todayTasks,
                    openInvitations,
                    unreadNotifications,
                    totalComments,
                    totalAttachments,
                },
                "Organization dashboard fetched successfully."
            )
        );
    });
const getWorkspaceDashboard =
    asyncHandler(async (req, res) => {
        const { workspaceId } = req.params;

        const dateFilter = getDateRange(
            req.query.dateRange
        );

        const [
            totalProjects,
            totalMembers,
            totalTasks,
            completedTasks,
            overdueTasks,
            todayTasks,
            openInvitations,
            unreadNotifications,
            totalComments,
            totalAttachments,
        ] = await Promise.all([
            Project.countDocuments({
                workspaceId,
                archived: false,
            }),

            User.countDocuments({
                workspaceId,
                archived: false,
            }),

            Task.countDocuments({
                workspaceId,
                archived: false,
                ...dateFilter,
            }),

            Task.countDocuments({
                workspaceId,
                archived: false,
                status: "DONE",
                ...dateFilter,
            }),

            Task.countDocuments({
                workspaceId,
                archived: false,
                ...getOverdueTaskFilter(),
            }),

            Task.countDocuments({
                workspaceId,
                archived: false,
                ...getTodayDateFilter(),
            }),

            Invitation.countDocuments({
                workspaceId,
                status: "PENDING",
            }),

            Notification.countDocuments({
                workspaceId,
                read: false,
            }),

            Comment.countDocuments({
                workspaceId,
                archived: false,
            }),

            Attachment.countDocuments({
                workspaceId,
                archived: false,
            }),
        ]);

        return res.status(200).json(
            new ApiResponse(
                200,
                {
                    totalProjects,
                    totalMembers,
                    totalTasks,
                    completedTasks,
                    overdueTasks,
                    todayTasks,
                    openInvitations,
                    unreadNotifications,
                    totalComments,
                    totalAttachments,
                },
                "Workspace dashboard fetched successfully."
            )
        );
    });
const getProjectDashboard =
    asyncHandler(async (req, res) => {
        const { projectId } = req.params;

        const dateFilter = getDateRange(
            req.query.dateRange
        );

        const [
            totalMembers,
            totalTasks,
            completedTasks,
            overdueTasks,
            todayTasks,
            openInvitations,
            unreadNotifications,
            totalComments,
            totalAttachments,
        ] = await Promise.all([
            User.countDocuments({
                projectIds: projectId,
                archived: false,
            }),

            Task.countDocuments({
                projectId,
                archived: false,
                ...dateFilter,
            }),

            Task.countDocuments({
                projectId,
                archived: false,
                status: "DONE",
                ...dateFilter,
            }),

            Task.countDocuments({
                projectId,
                archived: false,
                ...getOverdueTaskFilter(),
            }),

            Task.countDocuments({
                projectId,
                archived: false,
                ...getTodayDateFilter()
            }),

            Invitation.countDocuments({
                projectId,
                status: "PENDING",
            }),

            Notification.countDocuments({
                projectId,
                read: false,
            }),

            Comment.countDocuments({
                projectId,
                archived: false,
            }),

            Attachment.countDocuments({
                projectId,
                archived: false,
            }),
        ]);

        return res.status(200).json(
            new ApiResponse(
                200,
                {
                    totalMembers,
                    totalTasks,
                    completedTasks,
                    overdueTasks,
                    todayTasks,
                    openInvitations,
                    unreadNotifications,
                    totalComments,
                    totalAttachments,
                },
                "Project dashboard fetched successfully."
            )
        );
    });
const getUserDashboard =
    asyncHandler(async (req, res) => {
        const userId = req.user._id;

        const [
            assignedTasks,
            completedTasks,
            overdueTasks,
            todayTasks,
            unreadNotifications,
            totalComments,
            totalAttachments,
        ] = await Promise.all([
            Task.countDocuments({
                assignee: userId,
                archived: false,
            }),

            Task.countDocuments({
                assignee: userId,
                archived: false,
                status: "DONE",
            }),

            Task.countDocuments({
                assignee: userId,
                archived: false,
                ...getOverdueTaskFilter(),
            }),

            Task.countDocuments({
                assignee: userId,
                archived: false,
                ...getTodayDateFilter(),
            }),

            Notification.countDocuments({
                userId,
                isRead: false,
            }),

            Comment.countDocuments({
                authorId: userId,
                deleted: false,
            }),

            Attachment.countDocuments({
                uploadedBy: userId,
            }),
        ]);

        return res.status(200).json(
            new ApiResponse(
                200,
                {
                    assignedTasks,
                    completedTasks,
                    overdueTasks,
                    todayTasks,
                    unreadNotifications,
                    totalComments,
                    totalAttachments,
                },
                "User dashboard fetched successfully."
            )
        );
    });

export {
    getOrganizationDashboard,
    getWorkspaceDashboard,
    getProjectDashboard,
    getUserDashboard,
};
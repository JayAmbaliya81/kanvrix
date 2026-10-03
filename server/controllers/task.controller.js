import mongoose, { isValidObjectId } from "mongoose";
import { Task } from "../models/task.model.js";
import { Project } from "../models/project.model.js";
import { ApiError, ApiResponse, asyncHandler } from "../utils/index.js";

const listTasks = asyncHandler(async (req, res) => {
    const {
        projectId,
        assigneeId,
        status,
        priority,
        query = "",
        page = 1,
        limit = 10,
        sortBy = "createdAt",
        sortType = "desc",
    } = req.query;

    if (!projectId?.trim()) {
        throw new ApiError(400, "ProjectId is required");
    }

    if (!isValidObjectId(projectId)) {
        throw new ApiError(400, "ProjectId is invalid");
    }

    const limitValue = Math.min(parseInt(limit), 20);
    const sortOrder = sortType === "asc" ? 1 : -1;

    const allowedSortFields = [
        "createdAt",
        "updatedAt",
        "title",
        "priority",
        "status",
        "dueDate",
        "position",
    ];

    const sortField = allowedSortFields.includes(sortBy)
        ? sortBy
        : "createdAt";

    const matchStage = {
        archived: false,
        projectId: new mongoose.Types.ObjectId(projectId),
    };

    if (assigneeId) {
        if (!isValidObjectId(assigneeId)) {
            throw new ApiError(400, "AssigneeId is invalid");
        }

        matchStage.assigneeId = new mongoose.Types.ObjectId(assigneeId);
    }

    if (status) {
        matchStage.status = status;
    }

    if (priority) {
        matchStage.priority = priority;
    }

    if (query) {
        matchStage.title = {
            $regex: query,
            $options: "i",
        };
    }

    const Tasks = Task.aggregate([
        {
            $match: matchStage,
        },
        {
            $lookup: {
                from: "users",
                localField: "assigneeId",
                foreignField: "_id",
                as: "assignee",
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
                assignee: {
                    $first: "$assignee",
                },
            },
        },
        {
            $project: {
                archived: 0,
            },
        },
        {
            $sort: {
                [sortField]: sortOrder,
            },
        },
    ]);
    const options = {
        page: parseInt(page),
        limit: limitValue,
    };

    const taskList = await Task.aggregatePaginate(Tasks, options);

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                taskList,
                "Tasks fetched successfully"
            )
        );
});

const createTask = asyncHandler(async (req, res) => {
    const {
        organizationId,
        projectId,
        title,
        description,
        assigneeId,
        priority,
        status,
        dueDate,
        estimatedHours,
        spentHours,
        labels,
        attachments,
        comments,
        position,
    } = req.body;

    if ([organizationId, projectId, title].some((field) => field?.trim() === "")) {
        throw new ApiError(400, "All fields are required");
    }

    if (!isValidObjectId(organizationId)) {
        throw new ApiError(400, "OrganizationId is invalid");
    }

    if (!isValidObjectId(projectId)) {
        throw new ApiError(400, "ProjectId is invalid");
    }

    if (assigneeId && !isValidObjectId(assigneeId)) {
        throw new ApiError(400, "AssigneeId is invalid");
    }

    const project = await Project.findOne({
        _id: projectId,
        organizationId,
        archived: false,
    });

    if (!project) {
        throw new ApiError(404, "Project does not exists");
    }

    if (!project.managerId.equals(req.user._id)) {
        throw new ApiError(403, "Unauthorized access");
    }

    const task = await Task.create({
        organizationId,
        projectId,
        reporterId: req.user._id,
        createdBy: req.user._id,
        assigneeId: assigneeId || null,
        title,
        description: description?.trim() || "",
        priority,
        status,
        dueDate,
        estimatedHours,
        spentHours,
        labels: labels || [],
        attachments: attachments || [],
        comments: comments || [],
        position: position || 0,
    });

    const createdTask = await Task.findById(task._id).lean();

    if (!createdTask) {
        throw new ApiError(500, "Something went wrong while creating task");
    }

    return res
        .status(201)
        .json(
            new ApiResponse(
                200,
                createdTask,
                "Task created Successfully"
            )
        );
});

const findTask = asyncHandler(async (req, res) => {
    const { taskId } = req.params;

    if (!taskId?.trim()) {
        throw new ApiError(400, "TaskId is required (not provided)!!");
    }

    if (!isValidObjectId(taskId)) {
        throw new ApiError(400, "TaskId is invalid");
    } const task = await Task.findOne({
        _id: taskId,
        archived: false,
    })
        .populate("assigneeId", "name email avatarUrl")
        .populate("reporterId", "name email avatarUrl")
        .populate("labels")
        .populate("attachments")
        .populate("comments")
        .lean();

    if (!task) {
        throw new ApiError(404, "Task does not exists!!");
    }

    const project = await Project.findById(task.projectId).select("managerId");

    if (!project) {
        throw new ApiError(404, "Project does not exists");
    }

    if (!project.managerId.equals(req.user._id)) {
        throw new ApiError(403, "Unauthorized access");
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                task,
                "Task fetched successfully"
            )
        );
});
const updateTask = asyncHandler(async (req, res) => {
    const { taskId } = req.params;

    const {
        title,
        description,
        assigneeId,
        status,
        priority,
        dueDate,
        estimatedHours,
        spentHours,
        labels,
        attachments,
        comments,
        position,
        updatedBy,
    } = req.body;

    if (!taskId?.trim()) {
        throw new ApiError(400, "TaskId is required (not provided)!!");
    }

    if (!isValidObjectId(taskId)) {
        throw new ApiError(400, "TaskId is not valid!!");
    }

    if (assigneeId && !isValidObjectId(assigneeId)) {
        throw new ApiError(400, "AssigneeId is invalid");
    }

    const task = await Task.findOne({
        _id: taskId,
        archived: false,
    });

    if (!task) {
        throw new ApiError(404, "Task does not exists!!");
    }

    const project = await Project.findById(task.projectId);

    if (!project) {
        throw new ApiError(404, "Project does not exists");
    }

    if (!project.managerId.equals(req.user._id)) {
        throw new ApiError(403, "Unauthorized access");
    }

    const updateFields = {};

    if (title !== undefined) updateFields.title = title;
    if (description !== undefined) updateFields.description = description;
    if (assigneeId !== undefined) updateFields.assigneeId = assigneeId;
    if (status !== undefined) updateFields.status = status;
    if (priority !== undefined) updateFields.priority = priority;
    if (dueDate !== undefined) updateFields.dueDate = dueDate;
    if (estimatedHours !== undefined) updateFields.estimatedHours = estimatedHours;
    if (spentHours !== undefined) updateFields.spentHours = spentHours;
    if (labels !== undefined) updateFields.labels = labels;
    if (attachments !== undefined) updateFields.attachments = attachments;
    if (comments !== undefined) updateFields.comments = comments;
    if (position !== undefined) updateFields.position = position;

    updateFields.updatedBy = updatedBy || req.user._id;

    const updatedTask = await Task.findByIdAndUpdate(
        taskId,
        {
            $set: updateFields,
        },
        {
            returnDocument: "after",
        }
    ).lean();

    if (!updatedTask) {
        throw new ApiError(500, "Something went wrong while updating task");
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                updatedTask,
                "Task updated Successfully"
            )
        );
});

const deleteTask = asyncHandler(async (req, res) => {
    const { taskId } = req.params;

    if (!taskId?.trim()) {
        throw new ApiError(400, "TaskId is required (not provided)!!");
    }

    if (!isValidObjectId(taskId)) {
        throw new ApiError(400, "TaskId is not valid!!");
    }

    const task = await Task.findOne({
        _id: taskId,
        archived: false,
    });

    if (!task) {
        throw new ApiError(404, "Task does not exists!!");
    }

    const project = await Project.findById(task.projectId).select("managerId");

    if (!project) {
        throw new ApiError(404, "Project does not exists");
    }

    if (!project.managerId.equals(req.user._id)) {
        throw new ApiError(403, "Unauthorized access");
    } const deletedTask = await Task.findByIdAndUpdate(
        taskId,
        {
            $set: {
                archived: true,
                updatedBy: req.user._id,
            },
        },
        {
            returnDocument: "after",
        }
    ).lean();

    if (!deletedTask) {
        throw new ApiError(500, "Something went wrong while deleting task");
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                deletedTask,
                "Task deleted Successfully"
            )
        );
});
const changeTaskStatus = asyncHandler(async (req, res) => {
    const { taskId } = req.params;
    const { status } = req.body;

    if (!taskId?.trim()) {
        throw new ApiError(400, "TaskId is required (not provided)!!");
    }

    if (!isValidObjectId(taskId)) {
        throw new ApiError(400, "TaskId is not valid!!");
    }

    if (!status?.trim()) {
        throw new ApiError(400, "Status is required");
    }

    const task = await Task.findOne({
        _id: taskId,
        archived: false,
    });

    if (!task) {
        throw new ApiError(404, "Task does not exists!!");
    }

    const project = await Project.findById(task.projectId).select("managerId");

    if (!project) {
        throw new ApiError(404, "Project does not exists");
    }

    if (!project.managerId.equals(req.user._id)) {
        throw new ApiError(403, "Unauthorized access");
    }

    const updatedTask = await Task.findByIdAndUpdate(
        taskId,
        {
            $set: {
                status,
                completedAt: status === "DONE" ? new Date() : null,
                updatedBy: req.user._id,
            },
        },
        {
            returnDocument: "after",
        }
    ).lean();

    if (!updatedTask) {
        throw new ApiError(500, "Something went wrong while updating task status");
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                updatedTask,
                "Task status updated Successfully"
            )
        );
});

export {
    listTasks,
    createTask,
    findTask,
    updateTask,
    deleteTask,
    changeTaskStatus,
};
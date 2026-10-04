import { Task } from "../models/task.model.js";
import { Comment } from "../models/comment.model.js";
import { ApiError, ApiResponse, asyncHandler } from "../utils/index.js";

const listComments = asyncHandler(async (req, res) => {
    const { taskId } = req.params;

    const {
        page = 1,
        limit = 20,
    } = req.query;

    const task = await Task.findOne({
        _id: taskId,
        archived: false,
    });

    if (!task) {
        throw new ApiError(404, "Task does not exists!!");
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const comments = await Comment.find({
        taskId,
        deleted: false,
    })
        .populate("authorId", "name email avatarUrl")
        .select("-updatedBy")
        .sort({
            createdAt: 1,
        })
        .skip(skip)
        .limit(parseInt(limit))
        .lean();

    const totalComments = await Comment.countDocuments({
        taskId,
        deleted: false,
    });

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                {
                    docs: comments,
                    totalDocs: totalComments,
                    page: parseInt(page),
                    limit: parseInt(limit),
                },
                "Comments fetched successfully"
            )
        );
});

const createComment = asyncHandler(async (req, res) => {
    const { taskId } = req.params;

    const {
        organizationId,
        message,
        parentComment,
        mentions,
        attachments,
    } = req.body;

    const task = await Task.findOne({
        _id: taskId,
        archived: false,
    });

    if (!task) {
        throw new ApiError(404, "Task does not exists!!");
    }

    const comment = await Comment.create({
        organizationId,
        taskId,
        authorId: req.user._id,
        message,
        parentComment: parentComment || null,
        mentions: mentions || [],
        attachments: attachments || [],
        createdBy: req.user._id,
    });

    const createdComment = await Comment.findById(comment._id)
        .populate("authorId", "name email avatarUrl")
        .lean();

    if (!createdComment) {
        throw new ApiError(500, "Something went wrong while creating comment");
    }

    await Task.findByIdAndUpdate(
        taskId,
        {
            $push: {
                comments: createdComment._id,
            },
        }
    );

    return res
        .status(201)
        .json(
            new ApiResponse(
                201,
                createdComment,
                "Comment created Successfully"
            )
        );
});

export {
    listComments,
    createComment,
};
import path from "path";
import fs from "fs";

import { Task } from "../models/task.model.js";
import { Attachment } from "../models/attachment.model.js";
import {
    uploadOnCloudinary,
    deleteOnCloudinary,
} from "../config/cloudinary.js";
import {
    ApiError,
    ApiResponse,
    asyncHandler,
} from "../utils/index.js";

const listAttachments = asyncHandler(async (req, res) => {
    const { taskId } = req.params;

    const {
        page = 1,
        limit = 10,
    } = req.query;

    const task = await Task.findOne({
        _id: taskId,
        archived: false,
    });

    if (!task) {
        throw new ApiError(404, "Task does not exists!!");
    }

    const limitValue = Math.min(parseInt(limit), 20);
    const skip = (parseInt(page) - 1) * limitValue;

    const attachments = await Attachment.find({
        taskId,
    })
        .populate(
            "uploadedBy",
            "name email avatarUrl"
        )
        .sort({
            createdAt: -1,
        })
        .skip(skip)
        .limit(limitValue)
        .lean();

    const totalAttachments = await Attachment.countDocuments({
        taskId,
    });

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                {
                    docs: attachments,
                    totalDocs: totalAttachments,
                    page: parseInt(page),
                    limit: limitValue,
                },
                "Attachments fetched successfully"
            )
        );
});

const uploadAttachment = asyncHandler(async (req, res) => {
    const { taskId } = req.params;
    const { organizationId } = req.body;

    const task = await Task.findOne({
        _id: taskId,
        archived: false,
    });

    if (!task) {
        throw new ApiError(404, "Task does not exists!!");
    }

    if (!req.files || req.files.length === 0) {
        throw new ApiError(400, "Attachment is required");
    }

    const createdAttachments = [];

    for (const file of req.files) {

        const uploadedFile = await uploadOnCloudinary(
            file.path,
            "auto"
        );

        if (!uploadedFile) {
            throw new ApiError(
                500,
                "Something went wrong while uploading attachment"
            );
        }

        const extension = path
            .extname(file.originalname)
            .replace(".", "")
            .toLowerCase();

        let fileType = "OTHER";

        if (uploadedFile.resource_type === "image") {
            fileType = "IMAGE";
        } else if (uploadedFile.resource_type === "video") {
            fileType = "VIDEO";
        } else if (
            [
                "pdf",
                "doc",
                "docx",
                "xls",
                "xlsx",
                "ppt",
                "pptx",
                "txt",
                "csv",
            ].includes(extension)
        ) {
            fileType = "DOCUMENT";
        } else if (
            [
                "zip",
                "rar",
                "7z",
            ].includes(extension)
        ) {
            fileType = "ARCHIVE";
        } else if (
            [
                "mp3",
                "wav",
                "m4a",
            ].includes(extension)
        ) {
            fileType = "AUDIO";
        }

        const attachment = await Attachment.create({
            organizationId,
            taskId,
            uploadedBy: req.user._id,

            fileName: uploadedFile.display_name,
            originalFileName: file.originalname,

            url: uploadedFile.secure_url,
            publicId: uploadedFile.public_id,
            resourceType: uploadedFile.resource_type,

            mimeType: file.mimetype,
            extension,
            size: file.size,
            fileType,
        });

        createdAttachments.push(attachment._id);

        if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
        }
    }

    await Task.findByIdAndUpdate(
        taskId,
        {
            $push: {
                attachments: {
                    $each: createdAttachments,
                },
            },
        }
    );

    const uploadedAttachments = await Attachment.find({
        _id: {
            $in: createdAttachments,
        },
    }).lean();

    return res
        .status(201)
        .json(
            new ApiResponse(
                201,
                uploadedAttachments,
                "Attachment uploaded Successfully"
            )
        );
});

const deleteAttachment = asyncHandler(async (req, res) => {
    const {
        taskId,
        attachmentId,
    } = req.params;

    const task = await Task.findOne({
        _id: taskId,
        archived: false,
    });

    if (!task) {
        throw new ApiError(404, "Task does not exists!!");
    }

    const attachment = await Attachment.findOne(
        {
            _id: attachmentId,
            taskId,
        });

    if (!attachment) {
        throw new ApiError(
            404,
            "Attachment does not exists!!"
        );
    }

    await deleteOnCloudinary(
        attachment.publicId,
        {
            resource_type: attachment.resourceType,
        }
    );

    await Attachment.findByIdAndDelete(
        attachmentId
    );

    await Task.findByIdAndUpdate(
        taskId,
        {
            $pull: {
                attachments: attachmentId,
            },
        }
    );

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                {},
                "Attachment deleted Successfully"
            )
        );
});

export {
    listAttachments,
    uploadAttachment,
    deleteAttachment,
};
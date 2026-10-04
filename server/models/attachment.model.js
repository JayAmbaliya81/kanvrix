import mongoose, { Schema } from "mongoose";

const attachmentSchema = new mongoose.Schema(
    {
        organizationId: {
            type: Schema.Types.ObjectId,
            ref: "Organization",
            required: [true, "Organization is required"],
            index: true,
        },

        taskId: {
            type: Schema.Types.ObjectId,
            ref: "Task",
            required: [true, "Task is required"],
            index: true,
        },

        uploadedBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Uploader is required"],
            index: true,
        },

        fileName: {
            type: String,
            required: [true, "File name is required"],
            trim: true,
        },

        originalFileName: {
            type: String,
            required: true,
            trim: true,
        },

        url: {
            type: String,
            required: [true, "File URL is required"],
            trim: true,
        },

        publicId: {
            type: String,
            required: [true, "Cloudinary public ID is required"],
            trim: true,
        },
        resourceType: {        // required at the deletion in cloudinary ex: img,video etc..,
            type: String,
            required: [true, "Cloudinary resource type is required"],
            enum: [
                "image",
                "video",
                "raw",
            ],
        },

        mimeType: {
            type: String,
            required: [true, "MIME type is required"],
            trim: true,
        },

        extension: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
        },

        size: {
            type: Number,
            required: true,
            min: 0,
        },

        fileType: {
            type: String,
            enum: [
                "IMAGE",
                "VIDEO",
                "DOCUMENT",
                "AUDIO",
                "ARCHIVE",
                "OTHER",
            ],
            default: "OTHER",
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

attachmentSchema.index({
    taskId: 1,
    createdAt: -1,
});

attachmentSchema.virtual("fileSizeMB").get(function () {
    return (this.size / (1024 * 1024)).toFixed(2);
});

attachmentSchema.methods.isImage = function () {
    return this.fileType === "IMAGE";
};

attachmentSchema.statics.findByTask = function (taskId) {
    return this
        .find({ taskId })
        .sort({ createdAt: -1 });
};

attachmentSchema.statics.findByUploader = function (userId) {
    return this.find({ uploadedBy: userId });
};

export const Attachment = mongoose.model("Attachment", attachmentSchema);
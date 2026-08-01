import mongoose, { Schema } from "mongoose";

const commentSchema = new mongoose.Schema(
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

    authorId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Author is required"],
      index: true,
    },

    message: {
      type: String,
      required: [true, "Comment message is required"],
      trim: true,
      maxlength: 5000,
    },

    parentComment: {
      type: Schema.Types.ObjectId,
      ref: "Comment",
      default: null,
    },

    mentions: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    attachments: [
      {
        type: Schema.Types.ObjectId,
        ref: "Attachment",
      },
    ],

    edited: {
      type: Boolean,
      default: false,
    },

    editedAt: {
      type: Date,
      default: null,
    },

    deleted: {
      type: Boolean,
      default: false,
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);


commentSchema.index({
  taskId: 1,
  createdAt: 1,
});


commentSchema.methods.editComment = async function (message) {
  this.message = message;
  this.edited = true;
  this.editedAt = new Date();

  return this.save();
};

commentSchema.methods.softDelete = async function () {
  this.deleted = true;
  this.message = "This comment has been deleted.";

  return this.save();
};

commentSchema.statics.findByTask = function (taskId) {
  return this.find({
    taskId,
    deleted: false,
  }).sort({
    createdAt: 1,
  });
};

commentSchema.statics.findReplies = function (commentId) {
  return this.find({
    parentComment: commentId,
    deleted: false,
  });
};

export const Comment = mongoose.model("Comment", commentSchema);
import mongoose, { Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const notificationSchema = new mongoose.Schema(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: [true, "Organization is required"],
      index: true,
    },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Recipient is required"],
      index: true,
    },

    senderId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      default: null,
      index: true,
    },
    type: {
      type: String,
      enum: [
        "TASK_ASSIGNED",
        "TASK_UPDATED",
        "TASK_COMPLETED",
        "TASK_COMMENT",
        "PROJECT_CREATED",
        "PROJECT_UPDATED",
        "WORKSPACE_INVITE",
        "ORGANIZATION_INVITE",
        "MENTION",
        "SYSTEM"
      ],
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },

    entityType: {
      type: String,
      enum: [
        "PROJECT",
        "TASK",
        "COMMENT",
        "WORKSPACE",
        "ORGANIZATION"
      ],
      default: null,
    },

    entityId: {
      type: Schema.Types.ObjectId,
      default: null,
    },

    actionUrl: {
      type: String,
      default: "",
      trim: true,
    },

    isRead: {
      type: Boolean,
      default: false,
    },

    readAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

notificationSchema.index({
  userId: 1,
  isRead: 1,
});

notificationSchema.index({
  projectId: 1,
  createdAt: -1,
});

notificationSchema.index({
  organizationId: 1,
  createdAt: -1,
});

notificationSchema.methods.markAsRead = async function () {
  this.isRead = true;
  this.readAt = new Date();

  return this.save();
};

notificationSchema.methods.markAsUnread = async function () {
  this.isRead = false;
  this.readAt = null;

  return this.save();
};

notificationSchema.statics.findUnread = function (userId) {
  return this.find({
    userId,
    isRead: false,
  }).sort({
    createdAt: -1,
  });
};

notificationSchema.statics.findRecent = function (
  userId,
  limit = 20
) {
  return this.find({
    userId,
  })
    .sort({
      createdAt: -1,
    })
    .limit(limit);
};

notificationSchema.plugin(mongooseAggregatePaginate)

export const Notification = mongoose.model("Notification", notificationSchema);
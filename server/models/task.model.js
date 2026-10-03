import mongoose, { Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const taskSchema = new mongoose.Schema(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: [true, "Organization is required"],
      index: true,
    },

    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: [true, "Project is required"],
      index: true,
    },
    // person who will do the task assigned by reporter
    assigneeId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    // person who assign task
    reporterId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
      minlength: 3,
      maxlength: 200,
    },

    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 5000,
    },

    status: {
      type: String,
      enum: [
        "TODO",
        "IN_PROGRESS",
        "REVIEW",
        "DONE",
      ],
      default: "TODO",
    },

    priority: {
      type: String,
      enum: [
        "LOW",
        "MEDIUM",
        "HIGH",
        "CRITICAL",
      ],
      default: "MEDIUM",
    },

    dueDate: {
      type: Date,
      default: null,
    },

    completedAt: {
      type: Date,
      default: null,
    },

    estimatedHours: {
      type: Number,
      default: 0,
      min: 0,
    },

    spentHours: {
      type: Number,
      default: 0,
      min: 0,
    },

    position: {
      type: Number,
      default: 0,
    },

    labels: [
      {
        type: Schema.Types.ObjectId,
        ref: "Label",
      },
    ],

    attachments: [
      {
        type: Schema.Types.ObjectId,
        ref: "Attachment",
      },
    ],

    comments: [
      {
        type: Schema.Types.ObjectId,
        ref: "Comment",
      },
    ],

    archived: {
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

taskSchema.index({
  projectId: 1,
  status: 1,
});

taskSchema.index({
  assigneeId: 1,
  status: 1,
});

taskSchema.index({
  organizationId: 1,
  priority: 1,
});

taskSchema.index({
  dueDate: 1,
});

taskSchema.virtual("isOverdue").get(function () {
  return (
    this.status !== "DONE" &&
    this.dueDate &&
    this.dueDate < new Date()
  );
});

taskSchema.set("toJSON", {
  virtuals: true,
});

taskSchema.set("toObject", {
  virtuals: true,
});

taskSchema.methods.markComplete = async function () {
  this.status = "DONE";
  this.completedAt = new Date();
  return this.save();
};

taskSchema.methods.assignTo = async function (userId) {
  this.assigneeId = userId;
  return this.save();
};

taskSchema.methods.isAssigned = function () {
  return !!this.assigneeId;
};

taskSchema.statics.findByProject = function (projectId) {
  return this.find({
    projectId,
    archived: false,
  });
};

taskSchema.statics.findByAssignee = function (assigneeId) {
  return this.find({
    assigneeId,
    archived: false,
  });
};

taskSchema.statics.findOverdue = function () {
  return this.find({
    status: {
      $ne: "DONE",
    },
    dueDate: {
      $lt: new Date(),
    },
    archived: false,
  });
};

taskSchema.plugin(mongooseAggregatePaginate);

taskSchema.pre("save", function (next) {
  this.title = this.title.trim();

  if (this.status === "DONE" && !this.completedAt) {
    this.completedAt = new Date();
  }

  next();
});

export const Task = mongoose.model("Task", taskSchema);
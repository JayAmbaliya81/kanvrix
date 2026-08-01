import mongoose, { Schema } from "mongoose";

const labelSchema = new mongoose.Schema(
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

    name: {
      type: String,
      required: [true, "Label name is required"],
      trim: true,
      lowercase: true,
      minlength: 2,
      maxlength: 50,
    },

    color: {
      type: String,
      required: true,
      default: "#3B82F6",
      trim: true,
      uppercase: true
    },

    description: {
      type: String,
      trim: true,
      maxlength: 250,
      default: "",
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

labelSchema.index(
  {
    projectId: 1,
    name: 1,
  },
  {
    unique: true,
  }
);

labelSchema.methods.rename = async function (name) {
  this.name = name.trim();
  return this.save();
};

labelSchema.statics.findByProject = function (projectId) {
  return this
    .find({ projectId })
    .sort({ name: 1 });
};

labelSchema.statics.findByName = function (projectId, name) {
  return this.findOne({
    projectId,
    name,
  });
};

export const Label = mongoose.model("Label", labelSchema);


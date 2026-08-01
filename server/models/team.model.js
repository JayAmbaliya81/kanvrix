import mongoose, { Schema } from "mongoose";

const teamSchema = new Schema(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: [true, "Organization is required"],
      index: true,
    },

    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: "Workspace",
      required: [true, "Workspace is required"],
      index: true,
    },

    name: {
      type: String,
      required: [true, "Team name is required"],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    avatar: {
      type: String,
      default: "",
    },

    avatarPublicId: {
      type: String,
      default: ""
    },

    leaderId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Team leader is required"],
      index: true,
    },

    members: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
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

teamSchema.index(
  {
    workspaceId: 1,
    slug: 1,
  },
  {
    unique: true,
  }
);

teamSchema.index({
  organizationId: 1,
  archived: 1,
});

teamSchema.virtual("memberCount").get(function () {
  return this.members.length;
});

teamSchema.methods.isLeader = function (userId) {
  return this.leaderId.equals(userId);
};

teamSchema.methods.hasMember = function (userId) {
  return this.members.some((memberId) =>
    memberId.equals(userId)
  );
};

teamSchema.methods.addMember = async function (userId) {
  if (!this.hasMember(userId)) {
    this.members.push(userId);
    await this.save();
  }

  return this;
};

teamSchema.methods.removeMember = async function (userId) {
  this.members = this.members.filter(
    (memberId) => !memberId.equals(userId)
  );

  await this.save();

  return this;
};

teamSchema.statics.findByWorkspace = function (workspaceId) {
  return this.find({
    workspaceId,
    archived: false,
  });
};

teamSchema.statics.findByLeader = function (leaderId) {
  return this.find({
    leaderId,
    archived: false,
  });
};

export const Team = mongoose.model("Team", teamSchema);
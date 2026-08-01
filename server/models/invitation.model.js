import mongoose, { Schema } from "mongoose";

const invitationSchema = new mongoose.Schema(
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
      default: null,
    },

    teamId: {
      type: Schema.Types.ObjectId,
      ref: "Team",
      default: null,
    },

    invitedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Inviter is required"],
      index: true,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true,
    },

    role: {
      type: String,
      enum: [
        "OWNER",
        "ADMIN",
        "MANAGER",
        "MEMBER",
        "VIEWER",
      ],
      default: "MEMBER",
    },

    token: {
      type: String,
      required: true,
      unique: true,
    },

    status: {
      type: String,
      enum: [
        "PENDING",
        "ACCEPTED",
        "DECLINED",
        "EXPIRED",
        "CANCELLED",
      ],
      default: "PENDING",
    },

    expiresAt: {
      type: Date,
      required: true,
    },

    acceptedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

invitationSchema.index({
  organizationId: 1,
  email: 1,
});

invitationSchema.index(
  {
    expiresAt: 1,
  },
  {
    expireAfterSeconds: 0,
  }
);

invitationSchema.virtual("isExpired").get(function () {
  return this.expiresAt < new Date();
});

invitationSchema.methods.accept = async function () {
  if (this.expiresAt < new Date()) {
    throw new Error("Invitation has expired");
  }
  this.status = "ACCEPTED";
  this.acceptedAt = new Date();
  return this.save();
};

invitationSchema.methods.decline = async function () {
  this.status = "DECLINED";
  return this.save();
};

invitationSchema.statics.findPending = function (email) {
  return this.find({
    email,
    status: "PENDING",
  });
};

invitationSchema.statics.findByToken = function (token) {
  return this.findOne({
    token,
    status: "PENDING",
  });
};

invitationSchema.pre("save", function (next) {
  if (
    this.expiresAt < new Date() &&
    this.status === "PENDING"
  ) {
    this.status = "EXPIRED";
  }
  next();
});

export const Invitation = mongoose.model("Invitation", invitationSchema);
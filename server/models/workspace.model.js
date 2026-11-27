import mongoose, { Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const workspaceSchema = new Schema(
    {
        organizationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Organization",
            required: [true, "Organization is required"],
            index: true,
        },
        name: {
            type: String,
            required: [true, "Workspace name is required"],
            trim: true,
            lowercase: true,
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

        icon: {
            type: String,
            default: "",
        },

        color: {
            type: String,
            default: "#3B82F6",
        },

        visibility: {
            type: String,
            enum: ["PRIVATE", "PUBLIC"],
            default: "PRIVATE",
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        updatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

workspaceSchema.index(
    {
        organizationId: 1,
        slug: 1,
    },
    {
        unique: true,
    }
);


workspaceSchema.methods.isPublic = function () {
    return this.visibility === "PUBLIC";
};


// may have bug(check for bug here)
workspaceSchema.methods.isOwner = function (userId) {
    return this.createdBy?.equals(userId) ?? false;
};

workspaceSchema.statics.findBySlug = function (
    organizationId,
    slug
) {
    return this.findOne({
        organizationId,
        slug,
    });
};

workspaceSchema.plugin(mongooseAggregatePaginate)

export const Workspace = mongoose.model("Workspace", workspaceSchema);
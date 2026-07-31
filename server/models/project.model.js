import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
    {
        organizationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Organization",
            required: [true, "Organization is required"],
            index: true,
        },
        workspaceId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Workspace",
            required: [true, "Workspace is required"],
            index: true,
        },

        managerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Project manager is required"],
            index: true,
        },

        title: {
            type: String,
            required: [true, "Project title is required"],
            trim: true,
            minlength: 3,
            maxlength: 150,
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
            maxlength: 2000,
            default: "",
        },

        status: {
            type: String,
            enum: [
                "PLANNING",
                "ACTIVE",
                "ON_HOLD",
                "COMPLETED",
                "ARCHIVED",
            ],
            default: "PLANNING",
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

        visibility: {
            type: String,
            enum: ["PRIVATE", "PUBLIC"],
            default: "PRIVATE",
        },

        startDate: {
            type: Date,
            default: null,
        },

        deadline: {
            type: Date,
            default: null,
            index: true
        },

        archived: {
            type: Boolean,
            default: false,
        },

        teamMembers: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
            },
        ],

        labels: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Label",
            },
        ],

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

projectSchema.index(
    {
        organizationId: 1,
        workspaceId: 1,
        slug: 1,
    },
    {
        unique: true,
    }
);

projectSchema.index({
    workspaceId: 1,
    status: 1,
});

projectSchema.virtual("memberCount").get(function () {
    return this.teamMembers.length;
});


projectSchema.methods.isManager = function (userId) {
    return this.managerId.equals(userId);
};

projectSchema.methods.isArchived = function () {
    return this.archived;
};

projectSchema.methods.hasDeadline = function () {
    return !!this.deadline;
};

projectSchema.statics.findActive = function (organizationId) {
    return this.find({
        organizationId,
        archived: false,
        status: {
            $ne: "ARCHIVED",
        },
    });
};

projectSchema.statics.findByWorkspace = function (workspaceId) {
    return this.find({
        workspaceId,
        archived: false,
    });
};

projectSchema.statics.findByManager = function (managerId) {
    return this.find({
        managerId,
        archived: false,
    });
};

export const Project = mongoose.model("Project", projectSchema);
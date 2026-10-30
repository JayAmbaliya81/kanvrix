import mongoose, { Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const activityLogSchema = new mongoose.Schema(
    {
        organizationId: {
            type: Schema.Types.ObjectId,
            ref: "Organization",
            required: [true, "Organization is required"],
            index: true,
        },

        actorId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Actor is required"],
            index: true,
        },

        action: {
            type: String,
            required: [true, "Action is required"],
            trim: true,
            uppercase: true,
        },

        targetType: {
            type: String,
            required: true,
            enum: [
                "ORGANIZATION",
                "WORKSPACE",
                "TEAM",
                "PROJECT",
                "TASK",
                "COMMENT",
                "LABEL",
                "ATTACHMENT",
                "USER",
            ],
        },

        targetId: {
            type: Schema.Types.ObjectId,
            required: true,
        },

        metadata: {
            type: mongoose.Schema.Types.Mixed,
            default: {},
        },

        ipAddress: {
            type: String,
            default: "",
        },

        userAgent: {
            type: String,
            default: "",
        },
    },
    {
        timestamps: true,
    }
);

activityLogSchema.index({
    organizationId: 1,
    createdAt: -1,
});

activityLogSchema.index({
    actorId: 1,
    createdAt: -1,
});

activityLogSchema.index({
    targetType: 1,
    targetId: 1,
});

activityLogSchema.methods.isAction = function (action) {
    return this.action === action.toUpperCase();
};

activityLogSchema.statics.findByOrganization = function (
    organizationId,
    limit = 50
) {
    return this
        .find({ organizationId, })
        .sort({ createdAt: -1, })
        .limit(limit);
};

activityLogSchema.statics.findByActor = function (actorId) {
    return this
        .find({ actorId })
        .sort({ createdAt: -1 });
};

activityLogSchema.statics.findByTarget = function (targetType, targetId) {
    return this
        .find({
            targetType,
            targetId,
        })
        .sort({ createdAt: -1, });
};

activityLogSchema.plugin(mongooseAggregatePaginate);

export const ActivityLog = mongoose.model("ActivityLog", activityLogSchema);
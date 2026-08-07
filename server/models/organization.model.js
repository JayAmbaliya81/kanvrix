import mongoose, { Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2"
const organizationSchema = new Schema(
    {
        name: {
            type: String,
            required: [true, "Organization name is required"],
            trim: true,
            minlength: 2,
            maxlength: 100,
            index: true
        },
        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            index: true
        },
        ownerId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        subscriptionPlan: {
            type: String,
            enum: ["FREE", "STARTER", "PRO", "ENTERPRISE"],
            default: "FREE",
        },
        logoUrl: {
            type: String,
            default: ""
        },
        logo_publicId: {
            type: String,
            default: ""
        },
        status: {
            type: String,
            enum: ['ACTIVE', 'SUSPENDED', 'ARCHIVED'],
            default: 'ACTIVE',
        },
    },
    {
        timestamps: true
    }
);


organizationSchema.index({
    status: 1,
    subscriptionPlan: 1,
});


organizationSchema.methods.isOwner = function (userId) {
    return this.ownerId.equals(userId);
};

organizationSchema.methods.isActive = function () {
    return this.status === "ACTIVE";
};


organizationSchema.statics.findActive = function () {
    return this.find({
        status: "ACTIVE",
    });
};

organizationSchema.statics.findBySlug = function (slug) {
    return this.findOne({
        slug,
    });
};

organizationSchema.plugin(mongooseAggregatePaginate)

export const Organization = mongoose.model("Organization", organizationSchema);
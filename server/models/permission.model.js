import mongoose, { Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const permissionSchema = new Schema(
    {
        resource: {
            type: String,
            required: [true, "Resource is required"],
            trim: true,
            uppercase: true,
            maxlength: 100,
            index: true,
        },

        action: {
            type: String,
            required: [true, "Action is required"],
            trim: true,
            uppercase: true,
            maxlength: 100,
            index: true,
        },

        name: {
            type: String,
            required: [true, "Permission name is required"],
            trim: true,
            lowercase: true,
            unique: true,
            index: true,
        },

        description: {
            type: String,
            trim: true,
            maxlength: 500,
            default: "",
        },

        archived: {
            type: Boolean,
            default: false,
            index: true,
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

permissionSchema.index(
    {
        resource: 1,
        action: 1,
    },
    {
        unique: true,
    }
);

permissionSchema.methods.archive = async function () {
    this.archived = true;
    return await this.save();
};

permissionSchema.methods.restore = async function () {
    this.archived = false;
    return await this.save();
};

permissionSchema.statics.findActive = function () {
    return this.find({
        archived: false,
    });
};

permissionSchema.statics.findByResource = function (
    resource
) {
    return this.find({
        resource,
        archived: false,
    });
};

permissionSchema.plugin(
    mongooseAggregatePaginate
);

export const Permission = mongoose.model(
    "Permission",
    permissionSchema
);
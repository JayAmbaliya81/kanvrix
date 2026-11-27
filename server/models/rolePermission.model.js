import mongoose, { Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const permissionAssignmentSchema = new Schema(
    {
        permission: {
            type: Schema.Types.ObjectId,
            ref: "Permission",
            required: true,
        },

        scope: {
            type: String,
            enum: [
                "GLOBAL",
                "ORGANIZATION",
                "WORKSPACE",
                "PROJECT",
                "OWN",
            ],
            required: true,
        },
    },
    {
        _id: false,
    }
);

const rolePermissionSchema = new Schema(
    {
        role: {
            type: String,
            enum: [
                "SUPER_ADMIN",
                "OWNER",
                "MANAGER",
                "PROJECT_MANAGER",
                "MEMBER",
            ],
            required: true,
            unique: true,
            index: true,
        },

        permissions: [
            permissionAssignmentSchema,
        ],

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

rolePermissionSchema.index({
    role: 1,
    archived: 1,
});
rolePermissionSchema.methods.hasPermission =
    function (
        permissionId
    ) {
        return this.permissions.some(
            ({ permission }) =>
                permission.equals(permissionId)
        );
    };

rolePermissionSchema.methods.getScope =
    function (
        permissionId
    ) {
        const assignment =
            this.permissions.find(
                ({ permission }) =>
                    permission.equals(permissionId)
            );

        return assignment
            ? assignment.scope
            : null;
    };

rolePermissionSchema.methods.addPermission =
    async function (
        permissionId,
        scope
    ) {
        const exists =
            this.permissions.some(
                ({ permission }) =>
                    permission.equals(permissionId)
            );

        if (!exists) {
            this.permissions.push({
                permission: permissionId,
                scope,
            });

            await this.save();
        }

        return this;
    };

rolePermissionSchema.methods.removePermission =
    async function (
        permissionId
    ) {
        this.permissions =
            this.permissions.filter(
                ({ permission }) =>
                    !permission.equals(permissionId)
            );

        await this.save();

        return this;
    }; rolePermissionSchema.methods.updateScope =
        async function (
            permissionId,
            scope
        ) {
            const assignment =
                this.permissions.find(
                    ({ permission }) =>
                        permission.equals(permissionId)
                );

            if (assignment) {
                assignment.scope = scope;

                await this.save();
            }

            return this;
        };

rolePermissionSchema.methods.archive =
    async function () {
        this.archived = true;

        return await this.save();
    };

rolePermissionSchema.methods.restore =
    async function () {
        this.archived = false;

        return await this.save();
    };

rolePermissionSchema.statics.findActive =
    function () {
        return this.find({
            archived: false,
        }).populate("permissions.permission");
    };

rolePermissionSchema.statics.findByRole =
    function (role) {
        return this.findOne({
            role,
            archived: false,
        }).populate("permissions.permission");
    };

rolePermissionSchema.plugin(
    mongooseAggregatePaginate
);

export const RolePermission =
    mongoose.model(
        "RolePermission",
        rolePermissionSchema
    );
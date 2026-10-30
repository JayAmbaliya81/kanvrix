import { Permission } from "../models/permission.model.js";
import { RolePermission } from "../models/rolePermission.model.js";

import {
    ApiError,
    ApiResponse,
    asyncHandler,
} from "../utils/index.js";

const assignPermissionToRole = asyncHandler(async (req, res) => {
    const {
        role,
        permissionId,
        scope,
    } = req.body;

    const permission =
        await Permission.findById(permissionId);

    if (!permission) {
        throw new ApiError(
            404,
            "Permission does not exists"
        );
    }

    let rolePermission =
        await RolePermission.findOne({
            role,
        });

    if (!rolePermission) {
        rolePermission =
            await RolePermission.create({
                role,
                permissions: [],
                createdBy: req.user._id,
            });
    }

    if (
        rolePermission.hasPermission(
            permission._id
        )
    ) {
        throw new ApiError(
            409,
            "Permission already assigned to role"
        );
    }

    await rolePermission.addPermission(
        permission._id,
        scope
    );
    await refreshRolePermissionCache();

    await rolePermission.populate(
        "permissions.permission"
    );

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                rolePermission,
                "Permission assigned successfully"
            )
        );
});

const listRolePermissions = asyncHandler(async (req, res) => {
    const {
        archived,
        page = 1,
        limit = 20,
    } = req.query;

    const match = {};

    if (archived !== undefined) {
        match.archived =
            archived === "true";
    }

    const aggregate =
        RolePermission.aggregate([
            {
                $match: match,
            },
        ]);

    const rolePermissions =
        await RolePermission.aggregatePaginate(
            aggregate,
            {
                page: parseInt(page),
                limit: Math.min(
                    parseInt(limit),
                    50
                ),
            }
        );

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                rolePermissions,
                "Role permissions fetched successfully"
            )
        );
});
const findRolePermission = asyncHandler(async (req, res) => {
    const { role } = req.params;

    const rolePermission =
        await RolePermission.findByRole(role);

    if (!rolePermission) {
        throw new ApiError(
            404,
            "Role permission does not exists"
        );
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                rolePermission,
                "Role permission fetched successfully"
            )
        );
});

const removePermissionFromRole = asyncHandler(async (req, res) => {
    const { role } = req.params;
    const { permissionId } = req.body;

    const rolePermission =
        await RolePermission.findByRole(role);

    if (!rolePermission) {
        throw new ApiError(
            404,
            "Role permission does not exists"
        );
    }

    if (
        !rolePermission.hasPermission(
            permissionId
        )
    ) {
        throw new ApiError(
            404,
            "Permission is not assigned to this role"
        );
    }

    await rolePermission.removePermission(
        permissionId
    );
    await refreshRolePermissionCache();
    await rolePermission.populate(
        "permissions.permission"
    );

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                rolePermission,
                "Permission removed successfully"
            )
        );
});

const updatePermissionScope = asyncHandler(async (req, res) => {
    const { role } = req.params;

    const {
        permissionId,
        scope,
    } = req.body;

    const rolePermission =
        await RolePermission.findByRole(role);

    if (!rolePermission) {
        throw new ApiError(
            404,
            "Role permission does not exists"
        );
    }

    if (
        !rolePermission.hasPermission(
            permissionId
        )
    ) {
        throw new ApiError(
            404,
            "Permission is not assigned to this role"
        );
    }

    await rolePermission.updateScope(
        permissionId,
        scope
    );
    await refreshRolePermissionCache();

    await rolePermission.populate(
        "permissions.permission"
    );

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                rolePermission,
                "Permission scope updated successfully"
            )
        );
});
const archiveRolePermission = asyncHandler(async (req, res) => {
    const { role } = req.params;

    const rolePermission =
        await RolePermission.findByRole(role);

    if (!rolePermission) {
        throw new ApiError(
            404,
            "Role permission does not exists"
        );
    }

    await rolePermission.archive();
    await refreshRolePermissionCache();

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                rolePermission,
                "Role permission archived successfully"
            )
        );
});

const restoreRolePermission = asyncHandler(async (req, res) => {
    const { role } = req.params;

    const rolePermission =
        await RolePermission.findOne({
            role,
        });

    if (!rolePermission) {
        throw new ApiError(
            404,
            "Role permission does not exists"
        );
    }

    await rolePermission.restore();
    await refreshRolePermissionCache();
    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                rolePermission,
                "Role permission restored successfully"
            )
        );
});

const deleteRolePermission = asyncHandler(async (req, res) => {
    const { role } = req.params;

    const rolePermission =
        await RolePermission.findOneAndDelete({
            role,
        });
    await refreshRolePermissionCache();
    if (!rolePermission) {
        throw new ApiError(
            404,
            "Role permission does not exists"
        );
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                rolePermission,
                "Role permission deleted successfully"
            )
        );
});

export {
    assignPermissionToRole,
    listRolePermissions,
    findRolePermission,
    removePermissionFromRole,
    updatePermissionScope,
    archiveRolePermission,
    restoreRolePermission,
    deleteRolePermission,
};
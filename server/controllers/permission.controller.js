import { Permission } from "../models/permission.model.js";

import {
    ApiError,
    ApiResponse,
    asyncHandler,
} from "../utils/index.js";

const createPermission = asyncHandler(async (req, res) => {
    const {
        resource,
        action,
        name,
        description,
    } = req.body;

    const existingPermission =
        await Permission.findOne({
            name: name.toLowerCase(),
        });

    if (existingPermission) {
        throw new ApiError(
            409,
            "Permission already exists"
        );
    }

    const permission =
        await Permission.create({
            resource: resource.toUpperCase(),
            action: action.toUpperCase(),
            name: name.toLowerCase(),
            description,
            createdBy: req.user._id,
        });
    await refreshPermissionCache();

    return res
        .status(201)
        .json(
            new ApiResponse(
                201,
                permission,
                "Permission created successfully"
            )
        );
});

const listPermissions = asyncHandler(async (req, res) => {
    const {
        resource,
        action,
        archived,
        page = 1,
        limit = 20,
        sortType = "asc",
    } = req.query;

    const match = {};

    if (resource) {
        match.resource =
            resource.toUpperCase();
    }

    if (action) {
        match.action =
            action.toUpperCase();
    }

    if (archived !== undefined) {
        match.archived =
            archived === "true";
    }

    const aggregate =
        Permission.aggregate([
            {
                $match: match,
            },
            {
                $sort: {
                    resource:
                        sortType === "asc"
                            ? 1
                            : -1,
                    action:
                        sortType === "asc"
                            ? 1
                            : -1,
                },
            },
        ]);

    const permissions =
        await Permission.aggregatePaginate(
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
                permissions,
                "Permissions fetched successfully"
            )
        );
});
const findPermission = asyncHandler(async (req, res) => {
    const { permissionId } = req.params;

    const permission =
        await Permission.findById(
            permissionId
        ).lean();

    if (!permission) {
        throw new ApiError(
            404,
            "Permission does not exists"
        );
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                permission,
                "Permission fetched successfully"
            )
        );
});

const updatePermission = asyncHandler(async (req, res) => {
    const { permissionId } = req.params;

    const {
        resource,
        action,
        name,
        description,
    } = req.body;

    const permission =
        await Permission.findById(
            permissionId
        );

    if (!permission) {
        throw new ApiError(
            404,
            "Permission does not exists"
        );
    }

    if (resource !== undefined) {
        permission.resource =
            resource.toUpperCase();
    }

    if (action !== undefined) {
        permission.action =
            action.toUpperCase();
    }

    if (name !== undefined) {
        permission.name =
            name.toLowerCase();
    }

    if (description !== undefined) {
        permission.description =
            description;
    }

    permission.updatedBy =
        req.user._id;

    await permission.save();
    await refreshPermissionCache();

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                permission,
                "Permission updated successfully"
            )
        );
});

const archivePermission = asyncHandler(async (req, res) => {
    const { permissionId } = req.params;

    const permission =
        await Permission.findById(
            permissionId
        );

    if (!permission) {
        throw new ApiError(
            404,
            "Permission does not exists"
        );
    }

    await permission.archive();
    await refreshPermissionCache();
    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                permission,
                "Permission archived successfully"
            )
        );
});

const restorePermission = asyncHandler(async (req, res) => {
    const { permissionId } = req.params;

    const permission =
        await Permission.findById(
            permissionId
        );

    if (!permission) {
        throw new ApiError(
            404,
            "Permission does not exists"
        );
    }

    await permission.restore();
    await refreshPermissionCache();
    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                permission,
                "Permission restored successfully"
            )
        );
});

const deletePermission = asyncHandler(async (req, res) => {
    const { permissionId } = req.params;

    const permission =
        await Permission.findById(
            permissionId
        );

    if (!permission) {
        throw new ApiError(
            404,
            "Permission does not exists"
        );
    }

    const deletedPermission =
        await Permission.findByIdAndDelete(
            permissionId
        ).lean();
    await refreshPermissionCache();
    if (!deletedPermission) {
        throw new ApiError(
            500,
            "Something went wrong while deleting permission"
        );
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                deletedPermission,
                "Permission deleted successfully"
            )
        );
});

export {
    createPermission,
    listPermissions,
    findPermission,
    updatePermission,
    archivePermission,
    restorePermission,
    deletePermission,
};
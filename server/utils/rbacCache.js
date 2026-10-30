import { Permission } from "../models/permission.model.js";
import { RolePermission } from "../models/rolePermission.model.js";

const permissionCache = new Map();
const rolePermissionCache = new Map();

const loadPermissionCache = async () => {
    const permissions =
        await Permission.find({
            archived: false,
        })
            .select("_id name")
            .lean();

    permissionCache.clear();

    permissions.forEach((permission) => {
        permissionCache.set(
            permission.name,
            permission._id.toString()
        );
    });
};

const getPermissionId = async (
    permissionName
) => {
    if (permissionCache.size === 0) {
        await loadPermissionCache();
    }

    return (
        permissionCache.get(
            permissionName.toLowerCase()
        ) || null
    );
};

const refreshPermissionCache =
async () => {
    await loadPermissionCache();
};

const clearPermissionCache = () => {
    permissionCache.clear();
};
const loadRolePermissionCache =
async () => {
    const rolePermissions =
        await RolePermission.find({
            archived: false,
        })
            .populate(
                "permissions.permission"
            )
            .lean();

    rolePermissionCache.clear();

    rolePermissions.forEach(
        (rolePermission) => {
            rolePermissionCache.set(
                rolePermission.role,
                rolePermission
            );
        }
    );
};

const getRolePermission =
async (role) => {
    if (
        rolePermissionCache.size === 0
    ) {
        await loadRolePermissionCache();
    }

    return (
        rolePermissionCache.get(
            role
        ) || null
    );
};

const refreshRolePermissionCache =
async () => {
    await loadRolePermissionCache();
};

const clearRolePermissionCache =
() => {
    rolePermissionCache.clear();
};

const refreshRBACCache =
async () => {
    await Promise.all([
        loadPermissionCache(),
        loadRolePermissionCache(),
    ]);
};

const clearRBACCache = () => {
    clearPermissionCache();
    clearRolePermissionCache();
};

export {
    getPermissionId,
    getRolePermission,

    refreshPermissionCache,
    refreshRolePermissionCache,
    refreshRBACCache,

    clearPermissionCache,
    clearRolePermissionCache,
    clearRBACCache,
};
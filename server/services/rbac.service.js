import { Permission } from "../models/permission.model.js";
import { RolePermission } from "../models/rolePermission.model.js";

import {
    refreshPermissionCache,
    refreshRolePermissionCache,
} from "../utils/rbacCache.js";

const createPermission = async (payload) => {
    const permission = await Permission.create(payload);

    await refreshPermissionCache();

    return permission;
};

const updatePermission = async (
    permission,
    payload
) => {
    Object.assign(permission, payload);

    await permission.save();

    await refreshPermissionCache();

    return permission;
};

const deletePermission = async (permission) => {
    await Permission.findByIdAndDelete(permission._id);

    await refreshPermissionCache();

    return permission;
};
const assignPermission = async (
    rolePermission,
    permissionId,
    scope
) => {
    await rolePermission.addPermission(
        permissionId,
        scope
    );

    await refreshRolePermissionCache();

    return rolePermission;
};

const removePermission = async (
    rolePermission,
    permissionId
) => {
    await rolePermission.removePermission(
        permissionId
    );

    await refreshRolePermissionCache();

    return rolePermission;
};

const updatePermissionScope = async (
    rolePermission,
    permissionId,
    scope
) => {
    await rolePermission.updateScope(
        permissionId,
        scope
    );

    await refreshRolePermissionCache();

    return rolePermission;
};
const archiveRolePermission = async (
    rolePermission
) => {
    await rolePermission.archive();

    await refreshRolePermissionCache();

    return rolePermission;
};

const restoreRolePermission = async (
    rolePermission
) => {
    await rolePermission.restore();

    await refreshRolePermissionCache();

    return rolePermission;
};

const refreshRBAC = async () => {
    await Promise.all([
        refreshPermissionCache(),
        refreshRolePermissionCache(),
    ]);
};

const syncRBAC = async (callback) => {
    const result = await callback();

    await refreshRBAC();

    return result;
};

export {
    createPermission,
    updatePermission,
    deletePermission,

    assignPermission,
    removePermission,
    updatePermissionScope,

    archiveRolePermission,
    restoreRolePermission,

    refreshRBAC,
    syncRBAC
};
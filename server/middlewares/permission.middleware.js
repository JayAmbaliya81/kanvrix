import { ApiError } from "../utils/ApiError.js";

import {
    getPermissionId,
    getRolePermission,
} from "../utils/rbacCache.js";

const authorize =
    (permissionName) =>
    async (req, res, next) => {
        const permissionId =
            await getPermissionId(
                permissionName
            );

        if (!permissionId) {
            throw new ApiError(
                500,
                `Permission "${permissionName}" is not configured`
            );
        }

        const rolePermission =
            await getRolePermission(
                req.user.role
            );

        if (!rolePermission) {
            throw new ApiError(
                403,
                "Role permissions are not configured"
            );
        }

        const assignment =
            rolePermission.permissions.find(
                ({ permission }) =>
                    permission._id.toString() ===
                    permissionId
            );

        if (!assignment) {
            throw new ApiError(
                403,
                "You do not have permission to perform this action"
            );
        }

        req.permission = permissionName;
        req.permissionScope =
            assignment.scope;

        next();
    };

export { authorize };
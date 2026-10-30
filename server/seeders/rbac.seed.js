import { Permission } from "../models/permission.model.js";
import { RolePermission } from "../models/rolePermission.model.js";

import {
    PERMISSIONS,
    ROLES,
    SCOPES,
} from "../rbac.constants.js";

import {
    createPermission,
    assignPermission,
    syncRBAC,
} from "../services/rbac.service.js";

const buildPermissions = () => {
    const permissions = [];

    Object.values(PERMISSIONS).forEach((resource) => {
        Object.values(resource).forEach((permission) => {
            const [resourceName, action] =
                permission.split("_");

            permissions.push({
                resource: resourceName,
                action,
                name: permission.toLowerCase(),
                description: permission,
            });
        });
    });

    return permissions;
};

const seedPermissions = async (systemUserId) => {
    const permissions = buildPermissions();

    for (const permission of permissions) {
        const exists = await Permission.findOne({
            name: permission.name,
        });

        if (exists) {
            continue;
        }

        await createPermission({
            ...permission,
            createdBy: systemUserId,
        });
    }
};
const seedRolePermissions = async (systemUserId) => {
    const permissions =
        await Permission.find({
            archived: false,
        });

    const permissionMap =
        new Map(
            permissions.map((permission) => [
                permission.name,
                permission,
            ])
        );

    const roleMatrix = {
        SUPER_ADMIN: {
            scope: SCOPES[0],
            permissions: Object.values(
                PERMISSIONS
            ).flatMap((resource) =>
                Object.values(resource)
            ),
        },

        OWNER: {
            scope: SCOPES[1],
            permissions: Object.values(
                PERMISSIONS
            ).flatMap((resource) =>
                Object.values(resource)
            ),
        },

        MANAGER: {
            scope: SCOPES[2],
            permissions: [],
        },

        PROJECT_MANAGER: {
            scope: SCOPES[3],
            permissions: [],
        },

        MEMBER: {
            scope: SCOPES[4],
            permissions: [],
        },
    };

    for (const [role, config] of Object.entries(
        roleMatrix
    )) {
        let rolePermission =
            await RolePermission.findOne({
                role,
            });

        if (!rolePermission) {
            rolePermission =
                await RolePermission.create({
                    role,
                    permissions: [],
                    createdBy: systemUserId,
                });
        }

        for (const permissionName of config.permissions) {
            const permission =
                permissionMap.get(
                    permissionName.toLowerCase()
                );

            if (!permission) {
                continue;
            }

            if (
                rolePermission.hasPermission(
                    permission._id
                )
            ) {
                continue;
            }

            await assignPermission(
                rolePermission,
                permission._id,
                config.scope
            );
        }
    }
};
const seedRBAC = async (
    systemUserId
) => {
    await seedPermissions(
        systemUserId
    );

    await seedRolePermissions(
        systemUserId
    );

    await syncRBAC();
};

export {
    seedPermissions,
    seedRolePermissions,
    seedRBAC,
};
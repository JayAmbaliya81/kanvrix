import { ApiError } from "../utils/ApiError.js";

const checkScope =
    () =>
    async (req, res, next) => {
        const scope =
            req.permissionScope;

        const context =
            req.scopeContext || {};

        switch (scope) {
            case "GLOBAL":
                return next();

            case "ORGANIZATION":
                if (
                    context.organizationId?.toString() ===
                    req.user.authContext.organizationId?.toString()
                ) {
                    return next();
                }

                break;

            case "WORKSPACE":
                if (
                    context.workspaceId?.toString() ===
                    req.user.workspaceId?.toString()
                ) {
                    return next();
                }

                break;

            case "PROJECT":
                if (
                    Array.isArray(
                        req.user.authContext.managedProjects
                    ) &&
                    req.user.authContext.managedProjects.some(
                        (projectId) =>
                            projectId.toString() ===
                            context.projectId?.toString()
                    )
                ) {
                    return next();
                }

                break;

            case "OWN":
                if (
                    context.ownerId?.toString() ===
                    req.user._id.toString()
                ) {
                    return next();
                }

                break;
        }

        throw new ApiError(
            403,
            "You are not authorized to access this resource"
        );
    };

export { checkScope };
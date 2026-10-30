import { ApiError } from "../utils/ApiError.js";

const loadResource =
    ({
        Model,
        param,
        ownerField = "createdBy",
        organizationField = "organizationId",
        workspaceField = "workspaceId",
        projectField = "projectId",
    }) =>
    async (req, res, next) => {
        const resource =
            await Model.findById(
                req.params[param]
            );

        if (!resource) {
            throw new ApiError(
                404,
                "Resource does not exists"
            );
        }

        req.resource = resource;

        req.scopeContext = {
            ownerId:
                resource[ownerField] || null,

            organizationId:
                resource[
                    organizationField
                ] || null,

            workspaceId:
                resource[
                    workspaceField
                ] || null,

            projectId:
                resource[
                    projectField
                ] || null,
        };

        next();
    };

export { loadResource };
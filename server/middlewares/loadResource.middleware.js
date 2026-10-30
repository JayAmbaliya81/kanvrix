import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const loadResource =
    ({
        Model,
        param = "id",
        select = "",
        populate = [],
    }) =>
    asyncHandler(async (req, res, next) => {
        const resourceId =
            req.params[param];

        const query =
            Model.findById(resourceId);

        if (select) {
            query.select(select);
        }

        if (Array.isArray(populate)) {
            populate.forEach((option) =>
                query.populate(option)
            );
        }

        const resource =
            await query;

        if (!resource) {
            throw new ApiError(
                404,
                `${Model.modelName} not found`
            );
        }

        req.resource = resource;

        req.scopeContext = {
            organizationId:
                resource.organizationId,

            workspaceId:
                resource.workspaceId,

            projectId:
                resource.projectId,

            ownerId:
                resource.createdBy ??
                resource.ownerId ??
                resource.userId,
        };

        next();
    });

export { loadResource };
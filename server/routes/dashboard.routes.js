import { Router } from "express";

import { verifyJWT } from "../middlewares/auth.middleware.js";
import { loadUserContext } from "../middlewares/loadUserContext.middleware.js";
import { authorize } from "../middlewares/permission.middleware.js";
import { checkScope } from "../middlewares/scope.middleware.js";
import { Workspace } from "../models/workspace.model.js";
import { loadResource } from "../middlewares/loadResource.middleware.js";
import { Project } from "../models/project.model.js";
import {
    getOrganizationDashboard,
    getWorkspaceDashboard,
    getProjectDashboard,
    getUserDashboard,
} from "../controllers/dashboard.controller.js";

import {
    validateDashboardDateRange,
    validateOrganizationDashboard,
    validateWorkspaceDashboard,
    validateProjectDashboard,
} from "../validators/dashboard.validator.js";

import { PERMISSIONS } from "../rbac.constants.js";

const router = Router();

router.use(
    verifyJWT,
    loadUserContext
);

router.get(
    "/organization",
    authorize(
        PERMISSIONS.DASHBOARD.READ
    ),
    validateDashboardDateRange,
    getOrganizationDashboard
);

router.get(
    "/workspace/:workspaceId",

    authorize(
        PERMISSIONS.DASHBOARD.READ
    ),

    loadResource({
        Model: Workspace,
        param: "workspaceId",
    }),

    checkScope(),

    validateWorkspaceDashboard,

    validateDashboardDateRange,

    getWorkspaceDashboard
);

router.get(
    "/project/:projectId",

    authorize(
        PERMISSIONS.DASHBOARD.READ
    ),

    loadResource({
        Model: Project,
        param: "projectId",
    }),

    checkScope(),

    validateProjectDashboard,

    validateDashboardDateRange,

    getProjectDashboard
);

router.get(
    "/user",
    authorize(
        PERMISSIONS.DASHBOARD.READ
    ),
    validateDashboardDateRange,
    getUserDashboard
);


export default router;
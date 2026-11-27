import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";

import {
    findWorkspace,
    updateWorkspace,
    archiveWorkspace,
} from "../controllers/workspace.controller.js";

import {
    listProjects,
    createProject,
} from "../controllers/project.controller.js";

const router = Router();

router.use(verifyJWT);

// Workspace routes
router
    .route("/:workspaceId")
    .get(findWorkspace)
    .patch(updateWorkspace)
    .delete(archiveWorkspace);

// Workspace project routes
router
    .route("/:workspaceId/projects")
    .get(listProjects)
    .post(createProject);

export default router;
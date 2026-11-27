import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";

import {
    findProject,
    updateProject,
    archiveProject,
} from "../controllers/project.controller.js";

const router = Router();

router.use(verifyJWT);

// Project routes
router
    .route("/:projectId")
    .get(findProject)
    .patch(updateProject)
    .delete(archiveProject);

export default router;
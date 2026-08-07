import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
    findWorkspace,
    updateWorkspace,
    archiveWorkspace,
} from '../controllers/workspace.controller.js';

const router = Router();

router.use(verifyJWT);

router.route("/:workspaceId")
    .get(findWorkspace)
    .patch(updateWorkspace)
    .delete(archiveWorkspace);

export default router;

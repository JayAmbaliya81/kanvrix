import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
    listWorkspaces,
    createWorkspace
} from "../controllers/workspace.controller.js";

const router = Router({ mergeParams: true })

router.use(verifyJWT);


router.route("/")
    .get(listWorkspaces)
    .post(createWorkspace);

export default router;
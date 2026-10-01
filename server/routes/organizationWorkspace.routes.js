import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
    listWorkspaces,
    createWorkspace
} from "../controllers/workspace.controller.js";
import { upload } from "../middlewares/upload.middleware.js";

const router = Router({ mergeParams: true })

router.use(verifyJWT);


router.route("/")
    .get(listWorkspaces)
    .post(
        upload.fields([
            {
                name: "icon",
                maxCount: 1
            }
        ]),
        createWorkspace
    );

export default router;
import { Router } from "express";

import {
    listLabels,
    createLabel,
    findLabel,
    updateLabel,
    deleteLabel,
} from "../controllers/label.controller.js";

import { verifyJWT } from "../middlewares/auth.middleware.js";

import {
    validateCreateLabel,
    validateUpdateLabel,
    validateProjectId,
    validateLabelId,
} from "../validators/label.validator.js";

const router = Router();

router.use(verifyJWT);

router
    .route("/projects/:projectId/labels")
    .get(
        validateProjectId,
        listLabels
    )
    .post(
        validateCreateLabel,
        createLabel
    );

router
    .route("/:labelId")
    .get(
        validateLabelId,
        findLabel
    )
    .patch(
        validateUpdateLabel,
        updateLabel
    )
    .delete(
        validateLabelId,
        deleteLabel
    );

export default router;
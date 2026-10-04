import { Router } from "express";
import {
    listComments,
    createComment,
} from "../controllers/comment.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
    validateCreateComment,
    validateTaskId,
} from "../validators/comment.validator.js";

const router = Router();

router.use(verifyJWT);

router.route("/:taskId/comments")
    .get(
        validateTaskId,
        listComments
    )
    .post(
        validateCreateComment,
        createComment
    );

export default router;
import { Router } from "express";
import {
    listAttachments,
    uploadAttachment,
    deleteAttachment,
} from "../controllers/attachment.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/upload.middleware.js";
import {
    validateUploadAttachment,
    validateTaskId,
    validateAttachmentId,
} from "../validators/attachment.validator.js";

const router = Router();

router.use(verifyJWT);

router.route("/:taskId/attachments")
    .get(
        validateTaskId,
        listAttachments
    )
    .post(
        upload.array("attachments", 3),
        validateUploadAttachment,
        uploadAttachment
    );

router.route("/:taskId/attachments/:attachmentId")
    .delete(
        validateTaskId,
        validateAttachmentId,
        deleteAttachment
    );

export default router;
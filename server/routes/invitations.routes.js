import { Router } from "express";

import {
    listInvitations,
    findInvitation,
    createInvitation,
    acceptInvitation,
    declineInvitation,
    resendInvitation,
    cancelInvitation,
    deleteInvitation,
} from "../controllers/invitation.controller.js";

import { verifyJWT } from "../middlewares/auth.middleware.js";

import {
    validateCreateInvitation,
    validateInvitationId,
    validateInvitationToken,
    validateListInvitations,
} from "../validators/invitation.validator.js";

const router = Router();

router.use(verifyJWT);

router
    .route("/")
    .get(
        validateListInvitations,
        listInvitations
    )
    .post(
        validateCreateInvitation,
        createInvitation
    );

router
    .route("/:invitationId")
    .get(
        validateInvitationId,
        findInvitation
    )
    .delete(
        validateInvitationId,
        deleteInvitation
    );

router
    .route("/:invitationId/resend")
    .post(
        validateInvitationId,
        resendInvitation
    );

router
    .route("/:invitationId/cancel")
    .patch(
        validateInvitationId,
        cancelInvitation
    );

router
    .route("/accept/:token")
    .post(
        validateInvitationToken,
        acceptInvitation
    );

router
    .route("/decline/:token")
    .post(
        validateInvitationToken,
        declineInvitation
    );

export default router;
import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
    listOrganizations,
    findOrganization,
    createOrganization,
    updateOrganization,
    archiveOrganization,
} from '../controllers/organization.controller.js'
import { upload } from "../middlewares/upload.middleware.js";

const router = Router()

router.use(verifyJWT);

router.route("/")
    .get(listOrganizations)
    .post(
        upload.fields([
            {
                name: "logo",
                maxCount: 1
            }
        ]),
        createOrganization
    )


router.route("/:organizationId")
    .get(findOrganization)
    .patch(
        upload.fields([
            {
                name: "logo",
                maxCount: 1
            }
        ]),
        updateOrganization
    )
    .delete(archiveOrganization)

export default router
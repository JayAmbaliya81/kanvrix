import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
    listOrganizations,
    findOrganization,
    createOrganization,
    updateOrganization,
    archiveOrganization,
} from '../controllers/organization.controller.js'

const router = Router()

router.use(verifyJWT);

router.route("/")
    .get(listOrganizations)
    .post(createOrganization)


router.route("/:organizationId")
    .get(findOrganization)
    .patch(updateOrganization)
    .delete(archiveOrganization)

export default router
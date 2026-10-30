import { Router } from "express";

import { verifyJWT } from "../middlewares/auth.middleware.js";
import { loadUserContext } from "../middlewares/loadUserContext.middleware.js";
import { authorize } from "../middlewares/permission.middleware.js";

import { getAnalytics } from "../controllers/analytics.controller.js";

import {
    validateAnalyticsQuery,
    validateAnalyticsPagination,
    validateAnalyticsSorting,
} from "../validators/analytics.validator.js";

import { PERMISSIONS } from "../rbac.constants.js";

const router = Router();

router.use(
    verifyJWT,
    loadUserContext
);

router.get(
    "/",
    authorize(
        PERMISSIONS.ANALYTICS.READ
    ),
    validateAnalyticsQuery,
    validateAnalyticsPagination,
    validateAnalyticsSorting,
    getAnalytics
);

export default router;
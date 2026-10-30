import { Router } from "express";

import {
    listNotifications,
    findNotification,
    markNotificationAsRead,
    markNotificationAsUnread,
    markAllNotificationsAsRead,
    deleteNotification,
    deleteAllNotifications,
} from "../controllers/notification.controller.js";

import { verifyJWT } from "../middlewares/auth.middleware.js";

import {
    validateListNotifications,
    validateNotificationId,
} from "../validators/notification.validator.js";

const router = Router();

router.use(verifyJWT);

router
    .route("/")
    .get(
        validateListNotifications,
        listNotifications
    )
    .delete(
        deleteAllNotifications
    );

router
    .route("/read-all")
    .patch(
        markAllNotificationsAsRead
    );

router
    .route("/:notificationId")
    .get(
        validateNotificationId,
        findNotification
    )
    .delete(
        validateNotificationId,
        deleteNotification
    );

router
    .route("/:notificationId/read")
    .patch(
        validateNotificationId,
        markNotificationAsRead
    );

router
    .route("/:notificationId/unread")
    .patch(
        validateNotificationId,
        markNotificationAsUnread
    );

export default router;
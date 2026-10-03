import { Router } from "express";
import {
    listTasks,
    createTask,
    findTask,
    updateTask,
    deleteTask,
    changeTaskStatus,
} from "../controllers/task.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
    validateCreateTask,
    validateUpdateTask,
    validateTaskId,
} from "../validators/task.validator.js";

const router = Router();

router.use(verifyJWT);

router.route("/")
    .get(listTasks)
    .post(
        validateCreateTask,
        createTask
    );

router.route("/:taskId")
    .get(
        validateTaskId,
        findTask
    )
    .patch(
        validateUpdateTask,
        updateTask
    )
    .delete(
        validateTaskId,
        deleteTask
    );

router.route("/:taskId/status")
    .patch(
        validateTaskId,
        changeTaskStatus
    );

export default router;

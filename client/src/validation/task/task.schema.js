import { z } from "zod";

import {
    TASK_STATUS,
    TASK_PRIORITY,
} from "@/constants/task";

const objectIdSchema = z
    .string()
    .trim()
    .regex(
        /^[a-fA-F0-9]{24}$/,
        "Invalid ObjectId",
    );

const assigneeIdSchema = z
    .union([
        objectIdSchema,
        z.literal(""),
        z.null(),
    ])
    .optional()
    .transform((value) => value || null);

const statusSchema = z.enum([
    TASK_STATUS.TODO,
    TASK_STATUS.IN_PROGRESS,
    TASK_STATUS.REVIEW,
    TASK_STATUS.DONE,
]);

const prioritySchema = z.enum([
    TASK_PRIORITY.LOW,
    TASK_PRIORITY.MEDIUM,
    TASK_PRIORITY.HIGH,
    TASK_PRIORITY.CRITICAL,
]);

const dateSchema = z
    .union([
        z.string().refine(
            (value) => {
                if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
                    return false;
                }

                const date = new Date(
                    `${value}T00:00:00.000Z`,
                );

                return (
                    !Number.isNaN(date.getTime()) &&
                    date.toISOString().slice(0, 10) === value
                );
            },
            {
                message: "Invalid date",
            },
        ),

        z.literal(""),

        z.null(),
    ])
    .optional()
    .transform((value) => value || null);

const hoursSchema = z
    .number()
    .finite("Enter a valid number")
    .min(0, "Hours cannot be negative");

const taskFieldsSchema = z.object({
    title: z
        .string()
        .trim()
        .min(3, "Title must contain at least 3 characters")
        .max(200, "Title cannot exceed 200 characters"),

    description: z
        .string()
        .trim()
        .max(
            5000,
            "Description cannot exceed 5000 characters",
        )
        .optional(),

    assigneeId: assigneeIdSchema,

    priority: prioritySchema,

    dueDate: dateSchema,

    estimatedHours: hoursSchema,

    spentHours: hoursSchema,
});

export const createTaskSchema = taskFieldsSchema.extend({
    organizationId: objectIdSchema,

    projectId: objectIdSchema,

    status: statusSchema,
});

export const updateTaskSchema = taskFieldsSchema;

export const changeTaskStatusSchema = z.object({
    status: statusSchema,
});
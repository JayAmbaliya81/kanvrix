import { z } from "zod";

import {
    NOTIFICATION_TYPE,
    NOTIFICATION_ENTITY_TYPE,
    NOTIFICATION_MAX_PAGE_SIZE,
} from "@/constants/notification";

const objectIdSchema = z
    .string()
    .trim()
    .regex(
        /^[a-fA-F0-9]{24}$/,
        "Invalid identifier.",
    );

const optionalObjectIdSchema = z
    .union([
        objectIdSchema,
        z.literal(""),
    ])
    .optional();

const notificationTypeSchema = z.enum(
    Object.values(NOTIFICATION_TYPE),
);

const entityTypeSchema = z.enum(
    Object.values(NOTIFICATION_ENTITY_TYPE),
);

const dateSchema = z
    .string()
    .trim()
    .refine(
        (value) =>
            value === "" ||
            Number.isFinite(Date.parse(value)),
        {
            message: "Invalid date.",
        },
    )
    .optional();

export const notificationIdSchema =
    objectIdSchema;

export const notificationOrganizationIdSchema =
    objectIdSchema;

export const notificationFiltersSchema = z
    .object({
        organizationId:
            optionalObjectIdSchema,

        senderId:
            optionalObjectIdSchema,

        entityId:
            optionalObjectIdSchema,

        type: z
            .union([
                notificationTypeSchema,
                z.literal(""),
            ])
            .optional(),

        entityType: z
            .union([
                entityTypeSchema,
                z.literal(""),
            ])
            .optional(),

        isRead: z
            .enum(["", "true", "false"])
            .optional(),

        startDate: dateSchema,

        endDate: dateSchema,

        page: z
            .number()
            .int()
            .min(1)
            .default(1),

        limit: z
            .number()
            .int()
            .min(1)
            .max(NOTIFICATION_MAX_PAGE_SIZE)
            .default(20),

        sortType: z
            .enum(["asc", "desc"])
            .default("desc"),
    })
    .superRefine((values, context) => {
        if (
            values.startDate &&
            values.endDate &&
            Date.parse(values.startDate) >
                Date.parse(values.endDate)
        ) {
            context.addIssue({
                code: "custom",
                path: ["endDate"],
                message:
                    "End date cannot be before start date.",
            });
        }
    });
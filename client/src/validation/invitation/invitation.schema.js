import { z } from "zod";

import {
    INVITATION_ROLE,
    INVITATION_STATUS,
    INVITATION_EMAIL_MAX_LENGTH,
    INVITATION_MAX_PAGE_SIZE,
} from "@/constants/invitation";

const objectIdSchema = z
    .string()
    .trim()
    .regex(
        /^[a-fA-F0-9]{24}$/,
        "Invalid ObjectId",
    );

const optionalObjectIdSchema = z
    .union([
        objectIdSchema,
        z.literal(""),
        z.null(),
    ])
    .optional()
    .transform(
        (value) => value || null,
    );

const emailSchema = z
    .string()
    .trim()
    .min(1, "Email is required")
    .max(
        INVITATION_EMAIL_MAX_LENGTH,
        "Email is too long",
    )
    .email("Enter a valid email address")
    .transform(
        (value) => value.toLowerCase(),
    );

const roleSchema = z.enum(
    Object.values(INVITATION_ROLE),
);

const statusSchema = z.enum(
    Object.values(INVITATION_STATUS),
);

const futureDateSchema = z
    .string()
    .trim()
    .min(1, "Expiration date is required")
    .refine(
        (value) =>
            Number.isFinite(
                Date.parse(value),
            ),
        "Invalid expiration date",
    )
    .refine(
        (value) =>
            Date.parse(value) > Date.now(),
        "Expiration must be in the future",
    )
    .transform(
        (value) =>
            new Date(value).toISOString(),
    );

export const invitationIdSchema =
    objectIdSchema;

export const invitationTokenSchema = z
    .string()
    .trim()
    .min(
        1,
        "Invitation token is required",
    );

export const createInvitationSchema =
    z.object({
        organizationId: objectIdSchema,

        workspaceId:
            optionalObjectIdSchema,

        teamId:
            optionalObjectIdSchema,

        email: emailSchema,

        role: roleSchema,

        expiresAt: futureDateSchema,
    });

const optionalIdFilterSchema = z
    .union([
        objectIdSchema,
        z.literal(""),
    ])
    .optional()
    .transform(
        (value) => value || undefined,
    );

const optionalEmailFilterSchema = z
    .union([
        z.string().trim().email(
            "Enter a complete valid email address",
        ),
        z.literal(""),
    ])
    .optional()
    .transform(
        (value) =>
            value?.toLowerCase() ||
            undefined,
    );

export const invitationFiltersSchema =
    z.object({
        organizationId:
            optionalIdFilterSchema,

        workspaceId:
            optionalIdFilterSchema,

        teamId:
            optionalIdFilterSchema,

        email:
            optionalEmailFilterSchema,

        role: z
            .union([
                roleSchema,
                z.literal(""),
            ])
            .optional()
            .transform(
                (value) =>
                    value || undefined,
            ),

        status: z
            .union([
                statusSchema,
                z.literal(""),
            ])
            .optional()
            .transform(
                (value) =>
                    value || undefined,
            ),

        page: z
            .number()
            .int()
            .min(1)
            .default(1),

        limit: z
            .number()
            .int()
            .min(1)
            .max(
                INVITATION_MAX_PAGE_SIZE,
            )
            .default(20),

        sortType: z
            .enum(["asc", "desc"])
            .default("desc"),
    });
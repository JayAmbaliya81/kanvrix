import { z } from "zod";

import {
    COMMENT_MAX_LENGTH,
} from "@/constants/comment";

const objectIdSchema = z
    .string()
    .trim()
    .regex(
        /^[a-fA-F0-9]{24}$/,
        "Invalid ObjectId",
    );

const messageSchema = z
    .string()
    .trim()
    .min(
        1,
        "Comment message is required",
    )
    .max(
        COMMENT_MAX_LENGTH,
        `Comment cannot exceed ${COMMENT_MAX_LENGTH} characters`,
    );

const parentCommentSchema = z
    .union([
        objectIdSchema,
        z.literal(""),
        z.null(),
    ])
    .optional()
    .transform((value) => value || null);

const commentFieldsSchema = z.object({
    message: messageSchema,

    parentComment: parentCommentSchema,

    mentions: z
        .array(objectIdSchema)
        .default([]),

    attachments: z
        .array(objectIdSchema)
        .default([]),
});

export const commentFormSchema =
    commentFieldsSchema;

export const createCommentSchema =
    commentFieldsSchema.extend({
        organizationId: objectIdSchema,
    });

export const commentTaskIdSchema =
    objectIdSchema;
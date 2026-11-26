import { z } from "zod";

import {
    ATTACHMENT_MAX_FILES,
    ATTACHMENT_MAX_FILE_SIZE,
} from "@/constants/attachment";

import {
    isAllowedAttachmentMimeType,
} from "@/utils/attachment";

const objectIdSchema = z
    .string()
    .trim()
    .regex(
        /^[a-fA-F0-9]{24}$/,
        "Invalid identifier",
    );

export const attachmentTaskIdSchema =
    objectIdSchema;

export const attachmentIdSchema =
    objectIdSchema;

export const attachmentOrganizationIdSchema =
    objectIdSchema;

export const attachmentFileSchema = z
    .custom(
        (value) =>
            typeof File !== "undefined" &&
            value instanceof File,
        {
            message: "Invalid file",
        },
    )
    .superRefine((file, context) => {
        if (
            typeof File === "undefined" ||
            !(file instanceof File)
        ) {
            return;
        }

        if (
            file.size >
            ATTACHMENT_MAX_FILE_SIZE
        ) {
            context.addIssue({
                code: "custom",

                message:
                    `${file.name} exceeds the 5 MB file size limit`,
            });
        }

        if (
            !isAllowedAttachmentMimeType(
                file.type,
            )
        ) {
            context.addIssue({
                code: "custom",

                message:
                    `${file.name} has an unsupported file type`,
            });
        }
    });

export const attachmentFilesSchema = z
    .array(attachmentFileSchema)
    .min(
        1,
        "Select at least one attachment",
    )
    .max(
        ATTACHMENT_MAX_FILES,
        "Maximum 3 attachments are allowed",
    );

export const attachmentFormSchema = z.object({
    files: attachmentFilesSchema,
});

export const uploadAttachmentSchema = z.object({
    taskId: attachmentTaskIdSchema,

    organizationId:
        attachmentOrganizationIdSchema,

    files: attachmentFilesSchema,
});

export const deleteAttachmentSchema = z.object({
    taskId: attachmentTaskIdSchema,

    attachmentId: attachmentIdSchema,
});
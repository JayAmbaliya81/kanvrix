import { z } from "zod";

import {
    LABEL_NAME_MIN_LENGTH,
    LABEL_NAME_MAX_LENGTH,
    LABEL_DESCRIPTION_MAX_LENGTH,
    LABEL_HEX_COLOR_REGEX,
} from "@/constants/label";

const objectIdSchema = z
    .string()
    .trim()
    .regex(
        /^[a-fA-F0-9]{24}$/,
        "Invalid ObjectId",
    );

const labelNameSchema = z
    .string()
    .trim()
    .min(
        LABEL_NAME_MIN_LENGTH,
        `Label name must contain at least ${LABEL_NAME_MIN_LENGTH} characters`,
    )
    .max(
        LABEL_NAME_MAX_LENGTH,
        `Label name cannot exceed ${LABEL_NAME_MAX_LENGTH} characters`,
    )
    .transform((value) =>
        value.toLowerCase(),
    );

const labelColorSchema = z
    .string()
    .trim()
    .regex(
        LABEL_HEX_COLOR_REGEX,
        "Enter a valid hexadecimal color",
    )
    .transform((value) =>
        value.toUpperCase(),
    );

const labelDescriptionSchema = z
    .string()
    .trim()
    .max(
        LABEL_DESCRIPTION_MAX_LENGTH,
        `Description cannot exceed ${LABEL_DESCRIPTION_MAX_LENGTH} characters`,
    )
    .optional();

const labelFieldsSchema = z.object({
    name: labelNameSchema,

    color: labelColorSchema,

    description: labelDescriptionSchema,
});

export const createLabelSchema =
    labelFieldsSchema.extend({
        organizationId: objectIdSchema,

        projectId: objectIdSchema,
    });

export const updateLabelSchema =
    labelFieldsSchema.partial();
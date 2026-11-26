import { z } from "zod";

export const workspaceSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Workspace name is required"),

    slug: z
        .string()
        .trim()
        .min(2, "Slug is required"),

    description: z
        .string()
        .trim()
        .max(500)
        .optional(),

    color: z
        .string()
        .trim(),

    visibility: z.enum([
        "PRIVATE",
        "PUBLIC",
    ]),

    icon: z.any().optional(),
});
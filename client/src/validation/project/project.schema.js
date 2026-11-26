import { z } from "zod";

export const projectSchema = z.object({
    managerId: z.string().min(1),

    title: z
        .string()
        .trim()
        .min(3)
        .max(150),

    slug: z
        .string()
        .trim()
        .min(3),

    description: z
        .string()
        .max(2000)
        .optional(),

    status: z.enum([
        "PLANNING",
        "ACTIVE",
        "ON_HOLD",
        "COMPLETED",
        "ARCHIVED",
    ]),

    priority: z.enum([
        "LOW",
        "MEDIUM",
        "HIGH",
        "CRITICAL",
    ]),

    visibility: z.enum([
        "PRIVATE",
        "PUBLIC",
    ]),

    startDate: z
        .string()
        .nullable()
        .optional(),

    deadline: z
        .string()
        .nullable()
        .optional(),

    teamMembers: z
        .array(z.string())
        .default([]),
});
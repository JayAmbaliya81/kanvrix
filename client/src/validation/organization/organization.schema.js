import { z } from "zod";

export const organizationSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Organization name is required"),

    slug: z
        .string()
        .trim()
        .min(1, "Slug is required"),

    subscriptionPlan: z
        .string()
        .trim()
        .min(1, "Subscription plan is required"),

    status: z
        .string()
        .trim()
        .min(1, "Status is required"),

    logo: z
        .any()
        .optional(),
});
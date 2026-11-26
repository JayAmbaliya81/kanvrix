import { z } from "zod";

export const loginSchema = z.object({
    email: z
        .email("Please enter a valid email address."),

    password: z
        .string()
        .min(8, "Password must be at least 8 characters."),
});

export const registerSchema = z.object({
    name: z
        .string()
        .trim()
        .min(3, "Name must be at least 3 characters."),

    email: z
        .email("Please enter a valid email address."),

    password: z
        .string()
        .min(8, "Password must be at least 8 characters."),

    avatar: z
        .any()
        .optional(),
});
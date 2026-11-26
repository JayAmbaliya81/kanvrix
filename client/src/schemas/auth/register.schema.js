import { z } from "zod";

export const registerSchema = z.object({
    name: z
        .string()
        .trim()
        .min(3, "Name is required"),

    email: z
        .email("Invalid email"),

    password: z
        .string()
        .min(8, "Password must be at least 8 characters"),

    avatar: z
        .any()
        .optional(),
});

export const registerDefaultValues = {
    name: "",
    email: "",
    password: "",
    avatar: null,
};
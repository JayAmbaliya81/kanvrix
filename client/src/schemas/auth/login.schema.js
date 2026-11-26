import { z } from "zod";

export const loginSchema = z.object({
    email: z
        .email("Invalid email"),

    password: z
        .string()
        .min(8, "Password is required"),
});


export const loginDefaultValues = {
    email: "",
    password: "",
};
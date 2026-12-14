import { z } from "zod";

export const loginSchema = z.object({
    email: z.string().email("Please enter a valid email."),
    password: z.string().min(1, "Please enter your password."),
});

export const registerSchema = z.object({
    displayName: z.string().trim().min(1, "Please enter your name.").max(60),
    email: z.string().email("Please enter a valid email."),
    password: z.string().min(8, "Password must be at least 8 characters."),
});
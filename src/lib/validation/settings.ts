import { z } from "zod";
import { isValidTimeZone } from "@/lib/utils/dates";

export const LOCALES = [
    ["en", "English"],
    ["fil", "Filipino"],
    ["ceb", "Cebuano"],
] as const;

export const DATE_FORMATS = [
    ["mdy", "Dec 15"],
    ["dmy", "15 Dec"],
    ["iso", "2026-12-15"],
] as const;

export const LANDING_PAGES = [
    ["/home", "Home"],
    ["/tasks", "My Tasks"],
    ["/my-day", "My Day"],
    ["/projects", "Projects"],
    ["/lists", "Lists"],
    ["/calendar", "Calendar"],
    ["/notes", "Notes"],
] as const;

export const profileSchema = z.object({
    displayName: z.string().trim().min(1, "Please enter your name.").max(60),
    // Empty means "no username". Stored in lower case.
    username: z
        .string()
        .trim()
        .toLowerCase()
        .refine((v) => v === "" || /^[a-z0-9_]{3,20}$/.test(v), {
            message: "Username: 3-20 letters, numbers or underscores.",
        }),
    bio: z.string().trim().max(300, "Bio can be up to 300 characters."),
    locale: z.enum(["en", "fil", "ceb"]),
});

export const preferencesSchema = z.object({
    timezone: z.string().refine(isValidTimeZone, "Pick a valid timezone."),
    weekStartsOn: z.enum(["0", "1"]).transform((v) => Number(v) as 0 | 1),
    dateFormat: z.enum(["mdy", "dmy", "iso"]),
    landingPage: z.enum(LANDING_PAGES.map(([v]) => v) as [string, ...string[]]),
});

export const emailSchema = z.object({
    email: z.string().trim().email("Please enter a valid email."),
});
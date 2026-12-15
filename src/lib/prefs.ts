import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import {
    DEFAULT_TZ,
    isValidTimeZone,
    type DateFormat,
} from "@/lib/utils/dates";

export type Prefs = {
    userId: string;
    email: string;
    displayName: string;
    username: string;
    bio: string;
    locale: "en" | "fil" | "ceb";
    timezone: string;
    weekStartsOn: 0 | 1;
    dateFormat: DateFormat;
    landingPage: string;
};

const FULL_COLUMNS =
    "display_name, username, bio, locale, timezone, week_starts_on, date_format, default_landing";
const BASE_COLUMNS = "display_name, timezone, week_starts_on";

/**
 * The signed-in person's profile and preferences. Returns null when nobody is
 * signed in. Cached per request, so the layout and the page share one lookup.
 */
export const getPrefs = cache(async (): Promise<Prefs | null> => {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    // If the newest migration has not been run yet, fall back to the old
    // columns so the app keeps working instead of crashing.
    let row: Record<string, unknown> | null = null;
    const full = await supabase
        .from("profiles")
        .select(FULL_COLUMNS)
        .eq("id", user.id)
        .single();
    if (full.data) {
        row = full.data as Record<string, unknown>;
    } else {
        const base = await supabase
            .from("profiles")
            .select(BASE_COLUMNS)
            .eq("id", user.id)
            .single();
        row = (base.data as Record<string, unknown> | null) ?? null;
    }

    const tz = typeof row?.timezone === "string" ? row.timezone : DEFAULT_TZ;

    return {
        userId: user.id,
        email: user.email ?? "",
        displayName: (row?.display_name as string) || "",
        username: (row?.username as string) ?? "",
        bio: (row?.bio as string) ?? "",
        locale: ((row?.locale as Prefs["locale"]) ?? "en"),
        timezone: isValidTimeZone(tz) ? tz : DEFAULT_TZ,
        weekStartsOn: row?.week_starts_on === 0 ? 0 : 1,
        dateFormat: ((row?.date_format as DateFormat) ?? "mdy"),
        landingPage: (row?.default_landing as string) ?? "/home",
    };
});
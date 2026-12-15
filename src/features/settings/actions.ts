"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { resetPasswordSchema } from "@/lib/validation/auth";
import {
    emailSchema,
    preferencesSchema,
    profileSchema,
} from "@/lib/validation/settings";

export type SettingsState = { error?: string; message?: string } | undefined;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

async function currentUser() {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    return { supabase, user };
}

export async function updateProfile(
    _prev: SettingsState,
    fd: FormData
): Promise<SettingsState> {
    const parsed = profileSchema.safeParse({
        displayName: fd.get("displayName") ?? "",
        username: fd.get("username") ?? "",
        bio: fd.get("bio") ?? "",
        locale: fd.get("locale") ?? "en",
    });
    if (!parsed.success) return { error: parsed.error.issues[0].message };

    const { supabase, user } = await currentUser();
    if (!user) return { error: "You are not logged in." };

    const { data, error } = await supabase
        .from("profiles")
        .update({
            display_name: parsed.data.displayName,
            username: parsed.data.username || null,
            bio: parsed.data.bio || null,
            locale: parsed.data.locale,
        })
        .eq("id", user.id)
        .select("id");

    if (error) {
        // 23505 = unique violation (username already taken)
        return {
            error:
                error.code === "23505"
                    ? "That username is taken. Try another."
                    : "Could not save your profile.",
        };
    }
    if (!data?.length) return { error: "Could not save your profile." };

    revalidatePath("/", "layout");
    return { message: "Profile saved." };
}

export async function updatePreferences(
    _prev: SettingsState,
    fd: FormData
): Promise<SettingsState> {
    const parsed = preferencesSchema.safeParse({
        timezone: fd.get("timezone") ?? "",
        weekStartsOn: fd.get("weekStartsOn") ?? "1",
        dateFormat: fd.get("dateFormat") ?? "mdy",
        landingPage: fd.get("landingPage") ?? "/home",
    });
    if (!parsed.success) return { error: parsed.error.issues[0].message };

    const { supabase, user } = await currentUser();
    if (!user) return { error: "You are not logged in." };

    const { data, error } = await supabase
        .from("profiles")
        .update({
            timezone: parsed.data.timezone,
            week_starts_on: parsed.data.weekStartsOn,
            date_format: parsed.data.dateFormat,
            default_landing: parsed.data.landingPage,
        })
        .eq("id", user.id)
        .select("id");

    if (error || !data?.length) return { error: "Could not save your preferences." };

    revalidatePath("/", "layout");
    return { message: "Preferences saved." };
}

export async function changeEmail(
    _prev: SettingsState,
    fd: FormData
): Promise<SettingsState> {
    const parsed = emailSchema.safeParse({ email: fd.get("email") ?? "" });
    if (!parsed.success) return { error: parsed.error.issues[0].message };

    const { supabase, user } = await currentUser();
    if (!user) return { error: "You are not logged in." };
    if (parsed.data.email.toLowerCase() === (user.email ?? "").toLowerCase()) {
        return { error: "That is already your email." };
    }

    const { error } = await supabase.auth.updateUser(
        { email: parsed.data.email },
        { emailRedirectTo: `${siteUrl}/auth/callback?next=/settings` }
    );
    if (error) return { error: error.message };

    return {
        message:
            "Check your inbox. Open the link we sent to confirm the new address. If asked, confirm from your old address too.",
    };
}

export async function changePassword(
    _prev: SettingsState,
    fd: FormData
): Promise<SettingsState> {
    const parsed = resetPasswordSchema.safeParse({
        password: fd.get("password") ?? "",
        confirm: fd.get("confirm") ?? "",
    });
    if (!parsed.success) return { error: parsed.error.issues[0].message };

    const { supabase, user } = await currentUser();
    if (!user) return { error: "You are not logged in." };

    const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
    if (error) return { error: error.message };

    return { message: "Password updated." };
}
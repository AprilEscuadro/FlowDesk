"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
    forgotPasswordSchema,
    loginSchema,
    registerSchema,
    resetPasswordSchema,
} from "@/lib/validation/auth";

export type AuthState = { error?: string; message?: string } | undefined;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function login(
    _prev: AuthState,
    formData: FormData
): Promise<AuthState> {
    const parsed = loginSchema.safeParse({
        email: formData.get("email"),
        password: formData.get("password"),
    });
    if (!parsed.success) return { error: parsed.error.issues[0].message };

    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword(parsed.data);
    if (error) return { error: error.message };

    redirect("/home");
}

export async function register(
    _prev: AuthState,
    formData: FormData
): Promise<AuthState> {
    const parsed = registerSchema.safeParse({
        displayName: formData.get("displayName"),
        email: formData.get("email"),
        password: formData.get("password"),
    });
    if (!parsed.success) return { error: parsed.error.issues[0].message };

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
            data: { display_name: parsed.data.displayName },
            emailRedirectTo: `${siteUrl}/auth/callback`,
        },
    });
    if (error) return { error: error.message };

    // If email confirmation is ON in Supabase, there is no session yet.
    if (!data.session) {
        return { message: "Check your email to confirm your account, then log in." };
    }

    redirect("/home");
}

export async function signOut() {
    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect("/login");
}
export async function requestPasswordReset(
    _prev: AuthState,
    formData: FormData
): Promise<AuthState> {
    const parsed = forgotPasswordSchema.safeParse({ email: formData.get("email") });
    if (!parsed.success) return { error: parsed.error.issues[0].message };

    const supabase = await createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
        redirectTo: `${siteUrl}/auth/callback?next=/reset-password`,
    });
    if (error) return { error: error.message };

    // Same message whether or not the account exists.
    return { message: "If that email has an account, a reset link is on its way." };
}

export async function updatePassword(
    _prev: AuthState,
    formData: FormData
): Promise<AuthState> {
    const parsed = resetPasswordSchema.safeParse({
        password: formData.get("password"),
        confirm: formData.get("confirm"),
    });
    if (!parsed.success) return { error: parsed.error.issues[0].message };

    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { error: "Your reset link has expired. Request a new one." };

    const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
    if (error) return { error: error.message };

    redirect("/home");
}
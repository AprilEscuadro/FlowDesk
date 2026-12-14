"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function updateProfile(fd: FormData) {
    const displayName = String(fd.get("displayName") ?? "").trim().slice(0, 60);
    if (!displayName) return;
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    await supabase
        .from("profiles")
        .update({ display_name: displayName })
        .eq("id", user.id);
    revalidatePath("/", "layout");
}
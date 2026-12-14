"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getContext } from "@/lib/workspace";

export async function createProject(fd: FormData) {
    const name = String(fd.get("name") ?? "").trim().slice(0, 100);
    const description = String(fd.get("description") ?? "").trim().slice(0, 500);
    const rawColor = String(fd.get("color") ?? "");
    const color = /^#[0-9a-fA-F]{6}$/.test(rawColor) ? rawColor : "#8B7CF6";
    if (!name) return;

    const ctx = await getContext();
    if (!ctx) return;

    await ctx.supabase.from("projects").insert({
        workspace_id: ctx.workspaceId,
        name,
        description: description || null,
        color,
        created_by: ctx.user.id,
    });
    revalidatePath("/", "layout");
}

export async function deleteProject(id: string) {
    const ctx = await getContext();
    if (!ctx) return;
    await ctx.supabase.from("projects").delete().eq("id", id);
    revalidatePath("/", "layout");
    redirect("/projects");
}
"use server";

import { revalidatePath } from "next/cache";
import { getContext } from "@/lib/workspace";

const refresh = () => revalidatePath("/notes");

export async function createNote(fd: FormData) {
    const title = String(fd.get("title") ?? "").trim().slice(0, 120);
    const content = String(fd.get("content") ?? "").slice(0, 10000);
    if (!title && !content.trim()) return;
    const ctx = await getContext();
    if (!ctx) return;
    await ctx.supabase.from("notes").insert({
        workspace_id: ctx.workspaceId,
        title,
        content,
        created_by: ctx.user.id,
    });
    refresh();
}

export async function updateNote(fd: FormData) {
    const id = String(fd.get("id") ?? "");
    const title = String(fd.get("title") ?? "").trim().slice(0, 120);
    const content = String(fd.get("content") ?? "").slice(0, 10000);
    if (!id) return;
    const ctx = await getContext();
    if (!ctx) return;
    await ctx.supabase.from("notes").update({ title, content }).eq("id", id);
    refresh();
}

export async function deleteNote(id: string) {
    const ctx = await getContext();
    if (!ctx) return;
    await ctx.supabase.from("notes").delete().eq("id", id);
    refresh();
}
"use server";

import { revalidatePath } from "next/cache";
import { getContext } from "@/lib/workspace";

const refresh = () => revalidatePath("/lists");

export async function createList(fd: FormData) {
    const name = String(fd.get("name") ?? "").trim().slice(0, 100);
    if (!name) return;
    const ctx = await getContext();
    if (!ctx) return;
    await ctx.supabase
        .from("lists")
        .insert({ workspace_id: ctx.workspaceId, name, created_by: ctx.user.id });
    refresh();
}

export async function deleteList(id: string) {
    const ctx = await getContext();
    if (!ctx) return;
    await ctx.supabase.from("lists").delete().eq("id", id);
    refresh();
}

export async function addListItem(fd: FormData) {
    const text = String(fd.get("text") ?? "").trim().slice(0, 200);
    const listId = String(fd.get("listId") ?? "");
    if (!text || !listId) return;
    const ctx = await getContext();
    if (!ctx) return;
    await ctx.supabase
        .from("list_items")
        .insert({ list_id: listId, workspace_id: ctx.workspaceId, text });
    refresh();
}

export async function toggleListItem(id: string, checked: boolean) {
    const ctx = await getContext();
    if (!ctx) return;
    await ctx.supabase.from("list_items").update({ checked }).eq("id", id);
    refresh();
}

export async function deleteListItem(id: string) {
    const ctx = await getContext();
    if (!ctx) return;
    await ctx.supabase.from("list_items").delete().eq("id", id);
    refresh();
}
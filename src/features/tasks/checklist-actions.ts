"use server";

import { revalidatePath } from "next/cache";
import { getContext } from "@/lib/workspace";
import { checklistItemSchema, idSchema } from "@/lib/validation/tasks";

export type ActionResult = { error?: string };

const refresh = () => revalidatePath("/", "layout");

export async function addChecklistItem(
    taskId: string,
    title: string
): Promise<ActionResult> {
    const parsed = checklistItemSchema.safeParse({ taskId, title });
    if (!parsed.success) return { error: parsed.error.issues[0].message };

    const ctx = await getContext();
    if (!ctx) return { error: "You are not logged in." };

    const { data: last } = await ctx.supabase
        .from("task_checklist_items")
        .select("position")
        .eq("task_id", parsed.data.taskId)
        .order("position", { ascending: false })
        .limit(1)
        .maybeSingle();

    const { error } = await ctx.supabase.from("task_checklist_items").insert({
        task_id: parsed.data.taskId,
        workspace_id: ctx.workspaceId,
        title: parsed.data.title,
        position: (last?.position ?? -1) + 1,
    });
    if (error) return { error: "Could not add that item." };

    refresh();
    return {};
}

export async function toggleChecklistItem(
    id: string,
    completed: boolean
): Promise<ActionResult> {
    if (!idSchema.safeParse(id).success) return { error: "Invalid item." };

    const ctx = await getContext();
    if (!ctx) return { error: "You are not logged in." };

    const { data, error } = await ctx.supabase
        .from("task_checklist_items")
        .update({ is_completed: completed })
        .eq("id", id)
        .select("id");
    if (error) return { error: "Could not update that item." };
    // Row Level Security blocks a write without raising an error.
    if (!data?.length) return { error: "You cannot edit this item." };

    refresh();
    return {};
}

export async function deleteChecklistItem(id: string): Promise<ActionResult> {
    if (!idSchema.safeParse(id).success) return { error: "Invalid item." };

    const ctx = await getContext();
    if (!ctx) return { error: "You are not logged in." };

    const { data, error } = await ctx.supabase
        .from("task_checklist_items")
        .delete()
        .eq("id", id)
        .select("id");
    if (error) return { error: "Could not remove that item." };
    if (!data?.length) return { error: "You cannot remove this item." };

    refresh();
    return {};
}
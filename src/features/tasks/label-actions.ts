"use server";

import { revalidatePath } from "next/cache";
import { getContext } from "@/lib/workspace";
import { idSchema, labelSchema } from "@/lib/validation/tasks";
import type { Label } from "@/types/task";

export type LabelResult = { error?: string; label?: Label };

const refresh = () => revalidatePath("/", "layout");

export async function createLabel(
    name: string,
    color: string
): Promise<LabelResult> {
    const parsed = labelSchema.safeParse({ name, color });
    if (!parsed.success) return { error: parsed.error.issues[0].message };

    const ctx = await getContext();
    if (!ctx) return { error: "You are not logged in." };

    const { data, error } = await ctx.supabase
        .from("task_labels")
        .insert({
            workspace_id: ctx.workspaceId,
            name: parsed.data.name,
            color: parsed.data.color,
        })
        .select("id, name, color")
        .single();

    if (error) {
        // 23505 = unique violation (same name already exists)
        return {
            error:
                error.code === "23505"
                    ? "You already have a label with that name."
                    : "Could not create that label.",
        };
    }

    refresh();
    return { label: data as Label };
}

export async function setTaskLabel(
    taskId: string,
    labelId: string,
    on: boolean
): Promise<LabelResult> {
    if (!idSchema.safeParse(taskId).success || !idSchema.safeParse(labelId).success) {
        return { error: "Invalid label." };
    }

    const ctx = await getContext();
    if (!ctx) return { error: "You are not logged in." };

    if (on) {
        const { error } = await ctx.supabase.from("task_label_links").insert({
            task_id: taskId,
            label_id: labelId,
            workspace_id: ctx.workspaceId,
        });
        // 23505 = already attached, which is fine.
        if (error && error.code !== "23505") {
            return { error: "Could not add that label." };
        }
    } else {
        const { error } = await ctx.supabase
            .from("task_label_links")
            .delete()
            .eq("task_id", taskId)
            .eq("label_id", labelId);
        if (error) return { error: "Could not remove that label." };
    }

    refresh();
    return {};
}
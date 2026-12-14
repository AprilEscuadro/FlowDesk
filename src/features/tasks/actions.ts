"use server";

import { revalidatePath } from "next/cache";
import { getContext } from "@/lib/workspace";
import { taskSchema } from "@/lib/validation/tasks";
import { todayStr } from "@/lib/utils/dates";

export type FormState = { error?: string; success?: boolean } | undefined;

const refresh = () => revalidatePath("/", "layout");
const opt = (v: FormDataEntryValue | null) =>
    typeof v === "string" && v !== "" ? v : undefined;

export async function createTask(
    _prev: FormState,
    fd: FormData
): Promise<FormState> {
    const parsed = taskSchema.safeParse({
        title: fd.get("title"),
        priority: fd.get("priority"),
        dueDate: opt(fd.get("dueDate")),
        projectId: opt(fd.get("projectId")),
    });
    if (!parsed.success) return { error: parsed.error.issues[0].message };

    const ctx = await getContext();
    if (!ctx) return { error: "You are not logged in." };

    const { error } = await ctx.supabase.from("tasks").insert({
        workspace_id: ctx.workspaceId,
        title: parsed.data.title,
        priority: parsed.data.priority,
        due_date: parsed.data.dueDate ?? null,
        project_id: parsed.data.projectId ?? null,
        created_by: ctx.user.id,
    });
    if (error) return { error: error.message };

    refresh();
    return { success: true };
}

export async function toggleTask(id: string, completed: boolean) {
    const ctx = await getContext();
    if (!ctx) return;
    await ctx.supabase
        .from("tasks")
        .update({
            status: completed ? "completed" : "todo",
            completed_at: completed ? new Date().toISOString() : null,
        })
        .eq("id", id);
    refresh();
}

export async function deleteTask(id: string) {
    const ctx = await getContext();
    if (!ctx) return;
    await ctx.supabase.from("tasks").delete().eq("id", id);
    refresh();
}

export async function setMyDay(id: string, on: boolean) {
    const ctx = await getContext();
    if (!ctx) return;
    await ctx.supabase
        .from("tasks")
        .update({ my_day_date: on ? todayStr() : null })
        .eq("id", id);
    refresh();
}
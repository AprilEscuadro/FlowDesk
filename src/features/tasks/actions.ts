"use server";

import { revalidatePath } from "next/cache";
import { getContext } from "@/lib/workspace";
import { taskSchema, updateTaskSchema } from "@/lib/validation/tasks";
import { getPrefs } from "@/lib/prefs";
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
    const prefs = await getPrefs();
    await ctx.supabase
        .from("tasks")
        .update({ my_day_date: on ? todayStr(prefs?.timezone) : null })
        .eq("id", id);
    refresh();
}
export async function updateTask(fd: FormData): Promise<FormState> {
    const parsed = updateTaskSchema.safeParse({
        id: fd.get("id"),
        title: fd.get("title"),
        description: fd.get("description") ?? "",
        status: fd.get("status"),
        priority: fd.get("priority"),
        dueDate: opt(fd.get("dueDate")),
        projectId: opt(fd.get("projectId")),
    });
    if (!parsed.success) return { error: parsed.error.issues[0].message };

    const ctx = await getContext();
    if (!ctx) return { error: "You are not logged in." };

    const { id, title, description, status, priority, dueDate, projectId } = parsed.data;

    const { data: current } = await ctx.supabase
        .from("tasks")
        .select("completed_at")
        .eq("id", id)
        .single();
    if (!current) return { error: "Task not found." };

    const { data, error } = await ctx.supabase
        .from("tasks")
        .update({
            title,
            description: description || null,
            status,
            priority,
            due_date: dueDate ?? null,
            // Pages without a project dropdown leave the project as it is.
            ...(fd.has("projectId") ? { project_id: projectId ?? null } : {}),
            completed_at:
                status === "completed"
                    ? (current.completed_at ?? new Date().toISOString())
                    : null,
        })
        .eq("id", id)
        .select("id");
    if (error) return { error: error.message };
    // Row Level Security blocks a write without raising an error.
    if (!data?.length) return { error: "You cannot edit this task." };

    refresh();
    return { success: true };
}

export async function setArchived(id: string, archived: boolean) {
    const ctx = await getContext();
    if (!ctx) return;

    let status = "archived";
    if (!archived) {
        const { data } = await ctx.supabase
            .from("tasks")
            .select("completed_at")
            .eq("id", id)
            .single();
        status = data?.completed_at ? "completed" : "todo";
    }

    await ctx.supabase.from("tasks").update({ status }).eq("id", id);
    refresh();
}
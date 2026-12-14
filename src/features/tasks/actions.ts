"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { taskSchema } from "@/lib/validation/tasks";
import { getPersonalWorkspaceId } from "./queries";

export type TaskFormState = { error?: string; success?: boolean } | undefined;

export async function createTask(
    _prev: TaskFormState,
    formData: FormData
): Promise<TaskFormState> {
    const rawDue = formData.get("dueDate");
    const parsed = taskSchema.safeParse({
        title: formData.get("title"),
        priority: formData.get("priority"),
        dueDate: typeof rawDue === "string" && rawDue !== "" ? rawDue : undefined,
    });
    if (!parsed.success) return { error: parsed.error.issues[0].message };

    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { error: "You are not logged in." };

    const workspaceId = await getPersonalWorkspaceId();
    if (!workspaceId) return { error: "No workspace found." };

    const { error } = await supabase.from("tasks").insert({
        workspace_id: workspaceId,
        title: parsed.data.title,
        priority: parsed.data.priority,
        due_date: parsed.data.dueDate ?? null,
        created_by: user.id,
    });
    if (error) return { error: error.message };

    revalidatePath("/tasks");
    return { success: true };
}

export async function toggleTask(id: string, completed: boolean) {
    const supabase = await createClient();
    await supabase
        .from("tasks")
        .update({
            status: completed ? "completed" : "todo",
            completed_at: completed ? new Date().toISOString() : null,
        })
        .eq("id", id);
    revalidatePath("/tasks");
}

export async function deleteTask(id: string) {
    const supabase = await createClient();
    await supabase.from("tasks").delete().eq("id", id);
    revalidatePath("/tasks");
}
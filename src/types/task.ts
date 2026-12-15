export type Label = {
    id: string;
    name: string;
    color: string;
};

export type ChecklistItem = {
    id: string;
    title: string;
    is_completed: boolean;
    position: number;
};

export type Task = {
    id: string;
    title: string;
    description: string | null;
    status: "todo" | "in_progress" | "waiting" | "completed" | "archived";
    priority: "low" | "medium" | "high" | "urgent";
    due_date: string | null;
    my_day_date: string | null;
    project_id: string | null;
    created_at: string;
    task_checklist_items?: ChecklistItem[];
    // Supabase returns one object for a many-to-one link, but its TypeScript
    // helper guesses an array. Accept both and read it with taskLabels().
    task_label_links?: { task_labels: Label | Label[] | null }[];
};

export function taskLabels(task: Task): Label[] {
    return (task.task_label_links ?? []).flatMap((link) => {
        const raw = link.task_labels;
        return Array.isArray(raw) ? raw : raw ? [raw] : [];
    });
}

// Keep this as ONE string literal (no "+"), so the Supabase client can read it.
export const TASK_COLUMNS =
    "id, title, description, status, priority, due_date, my_day_date, project_id, created_at, task_checklist_items(id, title, is_completed, position), task_label_links(task_labels(id, name, color))";
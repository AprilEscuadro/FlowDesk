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
};

export const TASK_COLUMNS =
    "id, title, description, status, priority, due_date, my_day_date, project_id, created_at";
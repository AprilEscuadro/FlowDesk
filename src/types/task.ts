export type Task = {
    id: string;
    title: string;
    description: string | null;
    status: "todo" | "in_progress" | "waiting" | "completed" | "archived";
    priority: "low" | "medium" | "high" | "urgent";
    due_date: string | null;
    created_at: string;
};
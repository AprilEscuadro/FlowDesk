import { createClient } from "@/lib/supabase/server";
import { TaskForm } from "@/features/tasks/task-form";
import { TaskItem } from "@/features/tasks/task-item";
import type { Task } from "@/types/task";

export default async function TasksPage() {
    const supabase = await createClient();

    const { data } = await supabase
        .from("tasks")
        .select("id, title, description, status, priority, due_date, created_at")
        .is("parent_task_id", null)
        .neq("status", "archived")
        .order("due_date", { ascending: true, nullsFirst: false })
        .order("created_at", { ascending: false });

    const tasks = (data ?? []) as Task[];
    const open = tasks.filter((t) => t.status !== "completed");
    const completed = tasks.filter((t) => t.status === "completed");

    return (
        <div className="mx-auto max-w-2xl space-y-6">
            <h1 className="text-2xl font-semibold">My Tasks</h1>
            <TaskForm />

            <section className="space-y-2">
                {open.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        Nothing to do yet. Add your first task above.
                    </p>
                ) : (
                    <ul className="space-y-2">
                        {open.map((t) => (
                            <TaskItem key={t.id} task={t} />
                        ))}
                    </ul>
                )}
            </section>

            {completed.length > 0 && (
                <section className="space-y-2">
                    <h2 className="text-sm font-medium text-muted-foreground">
                        Completed ({completed.length})
                    </h2>
                    <ul className="space-y-2">
                        {completed.map((t) => (
                            <TaskItem key={t.id} task={t} />
                        ))}
                    </ul>
                </section>
            )}
        </div>
    );
}
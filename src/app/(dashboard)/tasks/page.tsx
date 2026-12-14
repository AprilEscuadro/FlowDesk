import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { TaskForm } from "@/features/tasks/task-form";
import { TaskItem } from "@/features/tasks/task-item";
import { todayStr } from "@/lib/utils/dates";
import { TASK_COLUMNS, type Task } from "@/types/task";

const chips = [
    ["", "All"],
    ["today", "Today"],
    ["overdue", "Overdue"],
    ["archived", "Archived"],
] as const;

export default async function TasksPage({
    searchParams,
}: {
    searchParams: Promise<{ q?: string; filter?: string }>;
}) {
    const { q, filter } = await searchParams;
    const supabase = await createClient();
    const today = todayStr();

    let query = supabase
        .from("tasks")
        .select(TASK_COLUMNS)
        .is("parent_task_id", null)
        .order("due_date", { ascending: true, nullsFirst: false })
        .order("created_at", { ascending: false });

    query =
        filter === "archived"
            ? query.eq("status", "archived")
            : query.neq("status", "archived");
    if (q) query = query.ilike("title", `%${q.replace(/[%_,]/g, " ")}%`);
    if (filter === "overdue")
        query = query.lt("due_date", today).neq("status", "completed");
    if (filter === "today") query = query.eq("due_date", today);

    const [{ data }, { data: projects }] = await Promise.all([
        query,
        supabase.from("projects").select("id, name").neq("status", "archived"),
    ]);

    const tasks = (data ?? []) as Task[];
    const names = Object.fromEntries((projects ?? []).map((p) => [p.id, p.name]));
    const open = tasks.filter((t) => t.status !== "completed");
    const completed = tasks.filter((t) => t.status === "completed");

    return (
        <div className="mx-auto max-w-3xl space-y-6">
            <h1 className="text-2xl font-semibold">My Tasks</h1>
            <TaskForm projects={projects ?? []} />

            <div className="flex flex-wrap items-center gap-2">
                {chips.map(([key, label]) => (
                    <Link
                        key={key}
                        href={key ? `/tasks?filter=${key}` : "/tasks"}
                        className={`rounded-full border px-3 py-1 text-sm ${(filter ?? "") === key
                            ? "bg-primary text-primary-foreground"
                            : "hover:bg-accent"
                            }`}
                    >
                        {label}
                    </Link>
                ))}
                {q && (
                    <span className="text-sm text-muted-foreground">
                        Results for &quot;{q}&quot;
                    </span>
                )}
            </div>

            <section className="space-y-2">
                {open.length === 0 ? (
                    <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                        {filter === "archived"
                            ? "No archived tasks."
                            : "Nothing here yet. Add your first task above."}
                    </p>
                ) : (
                    <ul className="space-y-2">
                        {open.map((t) => (
                            <TaskItem key={t.id} task={t} today={today} projectName={t.project_id ? names[t.project_id] : undefined} projects={projects ?? []} />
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
                            <TaskItem key={t.id} task={t} today={today} projectName={t.project_id ? names[t.project_id] : undefined} projects={projects ?? []} />
                        ))}
                    </ul>
                </section>
            )}
        </div>
    );
}
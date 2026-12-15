import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { TaskForm } from "@/features/tasks/task-form";
import { TaskItem } from "@/features/tasks/task-item";
import { getPrefs } from "@/lib/prefs";
import { todayStr } from "@/lib/utils/dates";
import { TASK_COLUMNS, type Label, type Task } from "@/types/task";

const chips = [
    ["", "All"],
    ["today", "Today"],
    ["overdue", "Overdue"],
    ["archived", "Archived"],
] as const;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function tasksHref(filter?: string, label?: string) {
    const params = new URLSearchParams();
    if (filter) params.set("filter", filter);
    if (label) params.set("label", label);
    const qs = params.toString();
    return qs ? `/tasks?${qs}` : "/tasks";
}

export default async function TasksPage({
    searchParams,
}: {
    searchParams: Promise<{ q?: string; filter?: string; label?: string }>;
}) {
    const { q, filter, label } = await searchParams;
    const labelId = label && UUID.test(label) ? label : undefined;
    const supabase = await createClient();
    const prefs = await getPrefs();
    const today = todayStr(prefs?.timezone);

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
    if (labelId) {
        const { data: links } = await supabase
            .from("task_label_links")
            .select("task_id")
            .eq("label_id", labelId);
        query = query.in(
            "id",
            (links ?? []).map((l) => l.task_id as string)
        );
    }

    const [{ data }, { data: projects }, { data: labelRows }] = await Promise.all([
        query,
        supabase.from("projects").select("id, name").neq("status", "archived"),
        supabase.from("task_labels").select("id, name, color").order("name"),
    ]);
    const allLabels = (labelRows ?? []) as Label[];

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
                        href={tasksHref(key, labelId)}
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

            {allLabels.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm text-muted-foreground">Labels:</span>
                    <Link
                        href={tasksHref(filter)}
                        className={`rounded-full border px-3 py-1 text-sm ${!labelId ? "bg-primary text-primary-foreground" : "hover:bg-accent"
                            }`}
                    >
                        Any
                    </Link>
                    {allLabels.map((l) => (
                        <Link
                            key={l.id}
                            href={tasksHref(filter, l.id)}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm ${labelId === l.id ? "bg-accent font-medium" : "hover:bg-accent"
                                }`}
                            style={labelId === l.id ? { borderColor: l.color } : undefined}
                        >
                            <span
                                className="h-2 w-2 rounded-full"
                                style={{ background: l.color }}
                                aria-hidden
                            />
                            {l.name}
                        </Link>
                    ))}
                </div>
            )}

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
                            <TaskItem key={t.id} task={t} today={today} projectName={t.project_id ? names[t.project_id] : undefined} projects={projects ?? []} allLabels={allLabels} />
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
                            <TaskItem key={t.id} task={t} today={today} projectName={t.project_id ? names[t.project_id] : undefined} projects={projects ?? []} allLabels={allLabels} />
                        ))}
                    </ul>
                </section>
            )}
        </div>
    );
}
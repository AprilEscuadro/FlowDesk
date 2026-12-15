import { createClient } from "@/lib/supabase/server";
import { TaskItem } from "@/features/tasks/task-item";
import { getPrefs } from "@/lib/prefs";
import { longDate, todayStr } from "@/lib/utils/dates";
import { TASK_COLUMNS, type Task } from "@/types/task";

export default async function MyDayPage() {
    const supabase = await createClient();
    const prefs = await getPrefs();
    const today = todayStr(prefs?.timezone);

    const [plan, due, carry] = await Promise.all([
        supabase
            .from("tasks")
            .select(TASK_COLUMNS)
            .eq("my_day_date", today)
            .neq("status", "archived")
            .order("created_at"),
        supabase
            .from("tasks")
            .select(TASK_COLUMNS)
            .neq("status", "completed")
            .neq("status", "archived")
            .lte("due_date", today)
            .or(`my_day_date.is.null,my_day_date.neq.${today}`),
        supabase
            .from("tasks")
            .select(TASK_COLUMNS)
            .neq("status", "completed")
            .neq("status", "archived")
            .lt("my_day_date", today),
    ]);

    const planned = (plan.data ?? []) as Task[];
    const carried = (carry.data ?? []) as Task[];
    const carriedIds = new Set(carried.map((t) => t.id));
    const suggestions = ((due.data ?? []) as Task[]).filter((t) => !carriedIds.has(t.id));
    const done = planned.filter((t) => t.status === "completed").length;
    const pct = planned.length ? Math.round((done / planned.length) * 100) : 0;

    return (
        <div className="mx-auto max-w-3xl space-y-8">
            <div>
                <h1 className="text-2xl font-semibold">My Day</h1>
                <p className="text-muted-foreground">{longDate(today)}</p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                    <div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                    {done} of {planned.length} done
                </p>
            </div>

            <section className="space-y-2">
                <h2 className="font-semibold">Today&apos;s plan</h2>
                {planned.length === 0 ? (
                    <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                        Your day is empty. Click the star on any task to add it here.
                    </p>
                ) : (
                    <ul className="space-y-2">
                        {planned.map((t) => (
                            <TaskItem key={t.id} task={t} today={today} />
                        ))}
                    </ul>
                )}
            </section>

            {carried.length > 0 && (
                <section className="space-y-2">
                    <h2 className="font-semibold">Unfinished from earlier days</h2>
                    <ul className="space-y-2">
                        {carried.map((t) => (
                            <TaskItem key={t.id} task={t} today={today} />
                        ))}
                    </ul>
                </section>
            )}

            {suggestions.length > 0 && (
                <section className="space-y-2">
                    <h2 className="font-semibold">Due today or overdue</h2>
                    <ul className="space-y-2">
                        {suggestions.map((t) => (
                            <TaskItem key={t.id} task={t} today={today} />
                        ))}
                    </ul>
                </section>
            )}
        </div>
    );
}
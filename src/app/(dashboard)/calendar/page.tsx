import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { MonthGrid } from "@/components/shared/month-grid";
import { TaskItem } from "@/features/tasks/task-item";
import { getPrefs } from "@/lib/prefs";
import { monthRange, shiftMonth, todayStr } from "@/lib/utils/dates";
import { TASK_COLUMNS, type Task } from "@/types/task";

export default async function CalendarPage({
    searchParams,
}: {
    searchParams: Promise<{ m?: string }>;
}) {
    const { m } = await searchParams;
    const prefs = await getPrefs();
    const today = todayStr(prefs?.timezone);

    let base = today.slice(0, 7);
    if (m && /^\d{4}-(0[1-9]|1[0-2])$/.test(m)) base = m;
    const [year, mon] = base.split("-").map(Number);
    const month0 = mon - 1;
    const { start, end } = monthRange(year, month0);

    const supabase = await createClient();
    const { data } = await supabase
        .from("tasks")
        .select(TASK_COLUMNS)
        .neq("status", "archived")
        .gte("due_date", start)
        .lte("due_date", end)
        .order("due_date");

    const tasks = (data ?? []) as Task[];
    const counts: Record<string, number> = {};
    for (const t of tasks) {
        if (t.due_date && t.status !== "completed") {
            counts[t.due_date] = (counts[t.due_date] ?? 0) + 1;
        }
    }

    const title = new Date(Date.UTC(year, month0, 1)).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    });

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold">{title}</h1>
                <div className="flex items-center gap-1">
                    <Link
                        href={`/calendar?m=${shiftMonth(year, month0, -1)}`}
                        aria-label="Previous month"
                        className="rounded-md p-2 hover:bg-accent"
                    >
                        <ChevronLeft className="h-5 w-5" />
                    </Link>
                    <Link href="/calendar" className="rounded-md px-3 py-1.5 text-sm hover:bg-accent">
                        Today
                    </Link>
                    <Link
                        href={`/calendar?m=${shiftMonth(year, month0, 1)}`}
                        aria-label="Next month"
                        className="rounded-md p-2 hover:bg-accent"
                    >
                        <ChevronRight className="h-5 w-5" />
                    </Link>
                </div>
            </div>

            <MonthGrid
                year={year}
                month0={month0}
                today={today}
                counts={counts}
                weekStartsOn={prefs?.weekStartsOn ?? 1}
            />

            <section className="space-y-2">
                <h2 className="font-semibold">Tasks this month</h2>
                {tasks.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No tasks with due dates this month.</p>
                ) : (
                    <ul className="space-y-2">
                        {tasks.map((t) => (
                            <TaskItem key={t.id} task={t} today={today} />
                        ))}
                    </ul>
                )}
            </section>
        </div>
    );
}
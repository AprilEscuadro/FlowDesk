import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { TaskItem } from "@/features/tasks/task-item";
import { MonthGrid } from "@/components/shared/month-grid";
import { getPrefs } from "@/lib/prefs";
import { greeting, longDate, monthRange, todayStr } from "@/lib/utils/dates";
import { TASK_COLUMNS, type Task } from "@/types/task";

export default async function HomePage() {
    const supabase = await createClient();
    const prefs = await getPrefs();
    const tz = prefs?.timezone ?? "Asia/Manila";
    const today = todayStr(tz);
    const [y, m] = today.split("-").map(Number);
    const { start, end } = monthRange(y, m - 1);

    const count = (table: string) =>
        supabase.from(table).select("id", { count: "exact", head: true });

    const [
        todayTasks,
        upcoming,
        openCount,
        overdueCount,
        projectCount,
        listCount,
        noteCount,
        monthTasks,
    ] = await Promise.all([
        supabase
            .from("tasks")
            .select(TASK_COLUMNS)
            .neq("status", "completed")
            .neq("status", "archived")
            .or(`due_date.eq.${today},my_day_date.eq.${today}`)
            .order("created_at", { ascending: false }),
        supabase
            .from("tasks")
            .select(TASK_COLUMNS)
            .neq("status", "completed")
            .neq("status", "archived")
            .gt("due_date", today)
            .order("due_date")
            .limit(5),
        count("tasks").neq("status", "completed").neq("status", "archived"),
        count("tasks")
            .neq("status", "completed")
            .neq("status", "archived")
            .lt("due_date", today),
        count("projects").neq("status", "archived"),
        count("lists"),
        count("notes"),
        supabase
            .from("tasks")
            .select("due_date")
            .neq("status", "completed")
            .neq("status", "archived")
            .gte("due_date", start)
            .lte("due_date", end),
    ]);

    const counts: Record<string, number> = {};
    for (const t of monthTasks.data ?? []) {
        if (t.due_date) counts[t.due_date] = (counts[t.due_date] ?? 0) + 1;
    }

    const todayList = (todayTasks.data ?? []) as Task[];
    const upcomingList = (upcoming.data ?? []) as Task[];

    const cards = [
        {
            href: "/tasks",
            title: "Tasks",
            cls: "border-violet-500/40 bg-violet-500/10",
            rows: [
                ["Open", openCount.count ?? 0],
                ["On today's plan", todayList.length],
                ["Overdue", overdueCount.count ?? 0],
            ],
        },
        {
            href: "/projects",
            title: "Projects",
            cls: "border-blue-500/40 bg-blue-500/10",
            rows: [["Active projects", projectCount.count ?? 0]],
        },
        {
            href: "/lists",
            title: "Lists",
            cls: "border-emerald-500/40 bg-emerald-500/10",
            rows: [["Lists", listCount.count ?? 0]],
        },
        {
            href: "/notes",
            title: "Notes",
            cls: "border-rose-500/40 bg-rose-500/10",
            rows: [["Notes", noteCount.count ?? 0]],
        },
    ];

    return (
        <div className="grid gap-8 xl:grid-cols-[1fr_320px]">
            <div className="space-y-8">
                <div>
                    <h1 className="text-3xl font-semibold">
                        {greeting(tz)}, {prefs?.displayName || "there"}!
                    </h1>
                    <p className="mt-1 text-muted-foreground">
                        {longDate(today)} · One organized desk for your whole life.
                    </p>
                </div>

                <section>
                    <h2 className="mb-3 text-lg font-semibold">Shortcuts</h2>
                    <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
                        {cards.map((c) => (
                            <Link
                                key={c.title}
                                href={c.href}
                                className={`rounded-2xl border p-4 transition-transform hover:-translate-y-0.5 ${c.cls}`}
                            >
                                <p className="mb-2 font-medium">{c.title}</p>
                                {c.rows.map(([label, value]) => (
                                    <div key={label} className="flex justify-between text-sm text-muted-foreground">
                                        <span>{label}</span>
                                        <span className="text-foreground">{value}</span>
                                    </div>
                                ))}
                            </Link>
                        ))}
                    </div>
                </section>

                <section>
                    <h2 className="mb-3 text-lg font-semibold">Today</h2>
                    {todayList.length === 0 ? (
                        <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                            Nothing planned for today. Add tasks or star some for My Day.
                        </p>
                    ) : (
                        <ul className="space-y-2">
                            {todayList.map((t) => (
                                <TaskItem key={t.id} task={t} today={today} />
                            ))}
                        </ul>
                    )}
                </section>

                <section>
                    <h2 className="mb-3 text-lg font-semibold">Upcoming deadlines</h2>
                    {upcomingList.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No upcoming deadlines.</p>
                    ) : (
                        <ul className="space-y-2">
                            {upcomingList.map((t) => (
                                <TaskItem key={t.id} task={t} today={today} />
                            ))}
                        </ul>
                    )}
                </section>
            </div>

            <aside className="h-fit rounded-3xl border bg-card p-5">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-semibold">
                        {new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-US", {
                            month: "long",
                            year: "numeric",
                            timeZone: "UTC",
                        })}
                    </h2>
                    <Link href="/calendar" className="text-sm text-primary">
                        Open
                    </Link>
                </div>
                <MonthGrid
                    year={y}
                    month0={m - 1}
                    today={today}
                    counts={counts}
                    weekStartsOn={prefs?.weekStartsOn ?? 1}
                    compact
                />
            </aside>
        </div>
    );
}
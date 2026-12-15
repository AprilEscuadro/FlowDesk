import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { deleteProject } from "@/features/projects/actions";
import { TaskForm } from "@/features/tasks/task-form";
import { TaskItem } from "@/features/tasks/task-item";
import { DeleteButton } from "@/components/shared/delete-button";
import { getPrefs } from "@/lib/prefs";
import { todayStr } from "@/lib/utils/dates";
import { TASK_COLUMNS, type Task } from "@/types/task";

export default async function ProjectDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const supabase = await createClient();
    const prefs = await getPrefs();
    const today = todayStr(prefs?.timezone);

    const { data: project } = await supabase
        .from("projects")
        .select("id, name, description, color")
        .eq("id", id)
        .single();
    if (!project) notFound();

    const { data } = await supabase
        .from("tasks")
        .select(TASK_COLUMNS)
        .eq("project_id", id)
        .neq("status", "archived")
        .order("created_at", { ascending: false });

    const tasks = (data ?? []) as Task[];
    const done = tasks.filter((t) => t.status === "completed").length;
    const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

    return (
        <div className="mx-auto max-w-3xl space-y-6">
            <Link href="/projects" className="text-sm text-muted-foreground hover:text-foreground">
                ← All projects
            </Link>
            <div className="flex items-start justify-between gap-2">
                <div>
                    <div className="mb-2 h-2 w-16 rounded-full" style={{ background: project.color }} />
                    <h1 className="text-2xl font-semibold">{project.name}</h1>
                    {project.description && (
                        <p className="text-muted-foreground">{project.description}</p>
                    )}
                </div>
                <DeleteButton
                    action={deleteProject.bind(null, project.id)}
                    label="Delete project"
                    confirmText={`Delete project "${project.name}"?`}
                />
            </div>

            <div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div className="h-full" style={{ width: `${pct}%`, background: project.color }} />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                    {done} of {tasks.length} tasks done ({pct}%)
                </p>
            </div>

            <TaskForm defaultProjectId={project.id} />

            {tasks.length === 0 ? (
                <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                    No tasks in this project yet.
                </p>
            ) : (
                <ul className="space-y-2">
                    {tasks.map((t) => (
                        <TaskItem key={t.id} task={t} today={today} />
                    ))}
                </ul>
            )}
        </div>
    );
}
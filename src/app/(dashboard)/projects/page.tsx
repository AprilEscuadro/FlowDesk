import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { createProject, deleteProject } from "@/features/projects/actions";
import { DeleteButton } from "@/components/shared/delete-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const colors = ["#8B7CF6", "#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#EC4899"];

export default async function ProjectsPage() {
    const supabase = await createClient();
    const [{ data: projects }, { data: tasks }] = await Promise.all([
        supabase
            .from("projects")
            .select("id, name, description, color, status")
            .neq("status", "archived")
            .order("created_at", { ascending: false }),
        supabase.from("tasks").select("project_id, status").not("project_id", "is", null),
    ]);

    const stats: Record<string, { total: number; done: number }> = {};
    for (const t of tasks ?? []) {
        const s = (stats[t.project_id] ??= { total: 0, done: 0 });
        s.total++;
        if (t.status === "completed") s.done++;
    }

    return (
        <div className="mx-auto max-w-5xl space-y-6">
            <h1 className="text-2xl font-semibold">Projects</h1>

            <form action={createProject} className="flex flex-col gap-2 rounded-2xl border bg-card p-4 md:flex-row">
                <Input name="name" placeholder="New project name" required maxLength={100} className="flex-1" />
                <Input name="description" placeholder="Short description (optional)" maxLength={500} className="flex-1" />
                <select name="color" className="h-9 rounded-md border bg-background px-3 text-sm" aria-label="Color">
                    {colors.map((c, i) => (
                        <option key={c} value={c} style={{ color: c }}>
                            ● Color {i + 1}
                        </option>
                    ))}
                </select>
                <Button type="submit">Create</Button>
            </form>

            {(projects ?? []).length === 0 ? (
                <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                    No projects yet. Create one above to group your tasks.
                </p>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {(projects ?? []).map((p) => {
                        const s = stats[p.id] ?? { total: 0, done: 0 };
                        const pct = s.total ? Math.round((s.done / s.total) * 100) : 0;
                        return (
                            <div key={p.id} className="rounded-2xl border bg-card p-4">
                                <div className="flex items-start justify-between gap-2">
                                    <Link href={`/projects/${p.id}`} className="min-w-0 flex-1">
                                        <div className="mb-2 h-2 w-12 rounded-full" style={{ background: p.color }} />
                                        <h2 className="truncate font-semibold">{p.name}</h2>
                                        {p.description && (
                                            <p className="line-clamp-2 text-sm text-muted-foreground">{p.description}</p>
                                        )}
                                    </Link>
                                    <DeleteButton
                                        action={deleteProject.bind(null, p.id)}
                                        label={`Delete project ${p.name}`}
                                        confirmText={`Delete project "${p.name}"? Its tasks stay, but lose the project link.`}
                                    />
                                </div>
                                <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
                                    <div className="h-full" style={{ width: `${pct}%`, background: p.color }} />
                                </div>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {s.done} of {s.total} tasks done ({pct}%)
                                </p>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
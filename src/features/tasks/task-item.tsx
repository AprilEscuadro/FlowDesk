"use client";

import { useState, useTransition } from "react";
import {
    Archive,
    ArchiveRestore,
    ChevronDown,
    Pencil,
    Star,
    Trash2,
} from "lucide-react";
import { deleteTask, setArchived, setMyDay, toggleTask } from "./actions";
import { TaskChecklist } from "./task-checklist";
import { TaskEditForm } from "./task-edit-form";
import { TaskLabels } from "./task-labels";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { usePrefs } from "@/components/prefs-provider";
import { prettyDate } from "@/lib/utils/dates";
import { taskLabels, type Label, type Task } from "@/types/task";

const priorityStyle: Record<Task["priority"], string> = {
    low: "bg-slate-500/15 text-slate-600 dark:text-slate-300",
    medium: "bg-blue-500/15 text-blue-600 dark:text-blue-300",
    high: "bg-orange-500/15 text-orange-600 dark:text-orange-300",
    urgent: "bg-red-500/15 text-red-600 dark:text-red-300",
};

export function TaskItem({
    task,
    today,
    projectName,
    projects,
    allLabels,
}: {
    task: Task;
    today: string;
    projectName?: string;
    projects?: { id: string; name: string }[];
    /** Pass the workspace's labels to let people add or remove labels on this task. */
    allLabels?: Label[];
}) {
    const { dateFormat } = usePrefs();
    const [pending, start] = useTransition();
    const [editing, setEditing] = useState(false);
    const [open, setOpen] = useState(false);
    const archived = task.status === "archived";
    const done = task.status === "completed";
    const inMyDay = task.my_day_date === today;
    const overdue = !done && !!task.due_date && task.due_date < today;

    const checklist = task.task_checklist_items ?? [];
    const checklistDone = checklist.filter((c) => c.is_completed).length;
    const labels = taskLabels(task);

    if (editing) {
        return (
            <li className="rounded-xl border bg-card p-3">
                <TaskEditForm task={task} projects={projects} onDone={() => setEditing(false)} />
            </li>
        );
    }

    return (
        <li className="rounded-xl border bg-card p-3">
            <div className={`flex items-center gap-3 ${pending ? "opacity-60" : ""}`}>
                <Checkbox
                    checked={done}
                    disabled={pending || archived}
                    aria-label={`Mark "${task.title}" as ${done ? "not done" : "done"}`}
                    onCheckedChange={(v) => start(() => toggleTask(task.id, v === true))}
                />
                <div className="min-w-0 flex-1">
                    <p className={`truncate ${done ? "text-muted-foreground line-through" : ""}`}>
                        {task.title}
                    </p>
                    {task.description && (
                        <p className="truncate text-sm text-muted-foreground">{task.description}</p>
                    )}
                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                        {task.due_date && (
                            <span className={overdue ? "font-medium text-red-500" : ""}>
                                {overdue ? "Overdue · " : "Due "}
                                {prettyDate(task.due_date, dateFormat)}
                            </span>
                        )}
                        {projectName && <span>· {projectName}</span>}
                        {task.status === "in_progress" && <span>· In progress</span>}
                        {task.status === "waiting" && <span>· Waiting</span>}
                        {checklist.length > 0 && (
                            <span>
                                · {checklistDone}/{checklist.length} checklist
                            </span>
                        )}
                        {labels.map((l) => (
                            <span
                                key={l.id}
                                className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] text-foreground"
                                style={{ borderColor: l.color }}
                            >
                                <span
                                    className="h-1.5 w-1.5 rounded-full"
                                    style={{ background: l.color }}
                                    aria-hidden
                                />
                                {l.name}
                            </span>
                        ))}
                    </p>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-xs ${priorityStyle[task.priority]}`}>
                    {task.priority}
                </span>
                <Button
                    variant="ghost"
                    size="icon"
                    disabled={pending}
                    title="Checklist and labels"
                    aria-label={`Checklist and labels for "${task.title}"`}
                    aria-expanded={open}
                    onClick={() => setOpen((v) => !v)}
                >
                    <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
                </Button>
                <Button
                    variant="ghost"
                    size="icon"
                    disabled={pending}
                    title="Edit task"
                    aria-label={`Edit "${task.title}"`}
                    onClick={() => setEditing(true)}
                >
                    <Pencil className="h-4 w-4" />
                </Button>
                <Button
                    variant="ghost"
                    size="icon"
                    disabled={pending}
                    title={archived ? "Restore task" : "Archive task"}
                    aria-label={`${archived ? "Restore" : "Archive"} "${task.title}"`}
                    onClick={() => start(() => setArchived(task.id, !archived))}
                >
                    {archived ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
                </Button>
                <Button
                    variant="ghost"
                    size="icon"
                    disabled={pending}
                    title={inMyDay ? "Remove from My Day" : "Add to My Day"}
                    aria-label={inMyDay ? "Remove from My Day" : "Add to My Day"}
                    onClick={() => start(() => setMyDay(task.id, !inMyDay))}
                >
                    <Star className={`h-4 w-4 ${inMyDay ? "fill-yellow-400 text-yellow-400" : ""}`} />
                </Button>
                <Button
                    variant="ghost"
                    size="icon"
                    disabled={pending}
                    aria-label={`Delete "${task.title}"`}
                    onClick={() => {
                        if (window.confirm(`Delete "${task.title}"?`)) {
                            start(() => deleteTask(task.id));
                        }
                    }}
                >
                    <Trash2 className="h-4 w-4" />
                </Button>
            </div>

            {open && (
                <div className="mt-3 space-y-4 border-t pt-3">
                    <TaskChecklist taskId={task.id} items={checklist} />
                    {allLabels ? (
                        <TaskLabels
                            taskId={task.id}
                            selectedIds={labels.map((l) => l.id)}
                            allLabels={allLabels}
                        />
                    ) : (
                        <p className="text-xs text-muted-foreground">
                            Open this task on the Tasks page to add or remove labels.
                        </p>
                    )}
                </div>
            )}
        </li>
    );
}
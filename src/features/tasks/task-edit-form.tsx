"use client";

import { useState, useTransition, type FormEvent } from "react";
import { updateTask } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Task } from "@/types/task";

const fieldCls = "h-9 rounded-md border bg-background px-3 text-sm";

export function TaskEditForm({
    task,
    projects,
    onDone,
}: {
    task: Task;
    projects?: { id: string; name: string }[];
    onDone: () => void;
}) {
    const [error, setError] = useState<string>();
    const [pending, start] = useTransition();

    function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault(); // keeps what was typed if saving fails
        const fd = new FormData(e.currentTarget);
        start(async () => {
            const result = await updateTask(fd);
            if (result?.error) setError(result.error);
            else onDone();
        });
    }

    return (
        <form onSubmit={submit} className="space-y-2">
            <input type="hidden" name="id" value={task.id} />
            <Input name="title" defaultValue={task.title} required maxLength={200} aria-label="Title" />
            <textarea
                name="description"
                defaultValue={task.description ?? ""}
                maxLength={2000}
                placeholder="Description"
                aria-label="Description"
                className="min-h-20 w-full rounded-md border bg-background px-3 py-2 text-sm"
            />
            <div className="flex flex-wrap gap-2">
                <select
                    name="status"
                    defaultValue={task.status === "archived" ? "todo" : task.status}
                    className={fieldCls}
                    aria-label="Status"
                >
                    <option value="todo">To do</option>
                    <option value="in_progress">In progress</option>
                    <option value="waiting">Waiting</option>
                    <option value="completed">Completed</option>
                </select>
                <select name="priority" defaultValue={task.priority} className={fieldCls} aria-label="Priority">
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                </select>
                {projects && (
                    <select name="projectId" defaultValue={task.project_id ?? ""} className={fieldCls} aria-label="Project">
                        <option value="">No project</option>
                        {projects.map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.name}
                            </option>
                        ))}
                    </select>
                )}
                <Input name="dueDate" type="date" defaultValue={task.due_date ?? ""} className="w-40" aria-label="Due date" />
            </div>
            {error && (
                <p className="text-sm text-red-500" role="alert">
                    {error}
                </p>
            )}
            <div className="flex gap-2">
                <Button type="submit" size="sm" disabled={pending}>
                    {pending ? "Saving..." : "Save"}
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={onDone}>
                    Cancel
                </Button>
            </div>
        </form>
    );
}
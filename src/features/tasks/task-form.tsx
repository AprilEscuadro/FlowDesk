"use client";

import { useActionState } from "react";
import { createTask } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const selectCls = "h-9 rounded-md border bg-background px-3 text-sm";

export function TaskForm({
    projects = [],
    defaultProjectId,
}: {
    projects?: { id: string; name: string }[];
    defaultProjectId?: string;
}) {
    const [state, action, pending] = useActionState(createTask, undefined);

    return (
        <form action={action} className="space-y-2">
            <div className="flex flex-col gap-2 lg:flex-row">
                <Input
                    name="title"
                    placeholder="Add a task..."
                    required
                    maxLength={200}
                    className="flex-1"
                />
                <select name="priority" defaultValue="medium" className={selectCls} aria-label="Priority">
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                </select>
                {defaultProjectId ? (
                    <input type="hidden" name="projectId" value={defaultProjectId} />
                ) : (
                    <select name="projectId" defaultValue="" className={selectCls} aria-label="Project">
                        <option value="">No project</option>
                        {projects.map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.name}
                            </option>
                        ))}
                    </select>
                )}
                <Input name="dueDate" type="date" className="lg:w-40" aria-label="Due date" />
                <Button type="submit" disabled={pending}>
                    {pending ? "Adding..." : "Add"}
                </Button>
            </div>
            {state?.error && (
                <p className="text-sm text-red-500" role="alert">
                    {state.error}
                </p>
            )}
        </form>
    );
}
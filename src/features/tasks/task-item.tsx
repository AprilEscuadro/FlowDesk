"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { toggleTask, deleteTask } from "./actions";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import type { Task } from "@/types/task";

const priorityStyle: Record<Task["priority"], string> = {
    low: "bg-slate-100 text-slate-700",
    medium: "bg-blue-100 text-blue-700",
    high: "bg-orange-100 text-orange-700",
    urgent: "bg-red-100 text-red-700",
};

export function TaskItem({ task }: { task: Task }) {
    const [pending, startTransition] = useTransition();
    const done = task.status === "completed";

    return (
        <li
            className={`flex items-center gap-3 rounded-lg border p-3 ${pending ? "opacity-60" : ""
                }`}
        >
            <Checkbox
                checked={done}
                disabled={pending}
                aria-label={`Mark "${task.title}" as ${done ? "not done" : "done"}`}
                onCheckedChange={(value) =>
                    startTransition(() => toggleTask(task.id, value === true))
                }
            />
            <div className="min-w-0 flex-1">
                <p className={`truncate ${done ? "text-muted-foreground line-through" : ""}`}>
                    {task.title}
                </p>
                {task.due_date && (
                    <p className="text-xs text-muted-foreground">Due {task.due_date}</p>
                )}
            </div>
            <span className={`rounded-full px-2 py-0.5 text-xs ${priorityStyle[task.priority]}`}>
                {task.priority}
            </span>
            <Button
                variant="ghost"
                size="icon"
                disabled={pending}
                aria-label={`Delete "${task.title}"`}
                onClick={() => {
                    if (window.confirm(`Delete "${task.title}"?`)) {
                        startTransition(() => deleteTask(task.id));
                    }
                }}
            >
                <Trash2 className="h-4 w-4" />
            </Button>
        </li>
    );
}
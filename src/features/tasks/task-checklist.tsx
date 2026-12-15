"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Plus, X } from "lucide-react";
import {
    addChecklistItem,
    deleteChecklistItem,
    toggleChecklistItem,
    type ActionResult,
} from "./checklist-actions";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import type { ChecklistItem } from "@/types/task";

export function TaskChecklist({
    taskId,
    items,
}: {
    taskId: string;
    items: ChecklistItem[];
}) {
    const [pending, start] = useTransition();
    const [error, setError] = useState<string>();
    const [title, setTitle] = useState("");
    const sorted = [...items].sort((a, b) => a.position - b.position);

    function run(fn: () => Promise<ActionResult>) {
        start(async () => {
            const result = await fn();
            setError(result.error);
        });
    }

    function add(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const text = title.trim();
        if (!text) return;
        start(async () => {
            const result = await addChecklistItem(taskId, text);
            setError(result.error);
            if (!result.error) setTitle(""); // keep the text if saving failed
        });
    }

    return (
        <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">Checklist</p>
            {sorted.length > 0 && (
                <ul className="space-y-1">
                    {sorted.map((item) => (
                        <li key={item.id} className="flex items-center gap-2">
                            <Checkbox
                                checked={item.is_completed}
                                disabled={pending}
                                aria-label={item.title}
                                onCheckedChange={(v) =>
                                    run(() => toggleChecklistItem(item.id, v === true))
                                }
                            />
                            <span
                                className={`flex-1 text-sm ${item.is_completed ? "text-muted-foreground line-through" : ""
                                    }`}
                            >
                                {item.title}
                            </span>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                disabled={pending}
                                aria-label={`Remove "${item.title}"`}
                                onClick={() => run(() => deleteChecklistItem(item.id))}
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </li>
                    ))}
                </ul>
            )}
            <form onSubmit={add} className="flex gap-2">
                <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Add a checklist item..."
                    maxLength={200}
                    aria-label="New checklist item"
                />
                <Button type="submit" size="icon" disabled={pending} aria-label="Add checklist item">
                    <Plus className="h-4 w-4" />
                </Button>
            </form>
            {error && (
                <p className="text-sm text-red-500" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
}
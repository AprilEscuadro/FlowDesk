"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { createLabel, setTaskLabel, type LabelResult } from "./label-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Label } from "@/types/task";

const COLORS = ["#8B7CF6", "#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#EC4899"];

export function TaskLabels({
    taskId,
    selectedIds,
    allLabels,
}: {
    taskId: string;
    selectedIds: string[];
    allLabels: Label[];
}) {
    const [pending, start] = useTransition();
    const [error, setError] = useState<string>();
    const [name, setName] = useState("");
    const [color, setColor] = useState(COLORS[0]);

    function toggle(labelId: string, on: boolean) {
        start(async () => {
            const result: LabelResult = await setTaskLabel(taskId, labelId, on);
            setError(result.error);
        });
    }

    function create(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const text = name.trim();
        if (!text) return;
        start(async () => {
            const created = await createLabel(text, color);
            if (created.error || !created.label) {
                setError(created.error);
                return;
            }
            // Attach the new label to this task right away.
            const attached = await setTaskLabel(taskId, created.label.id, true);
            setError(attached.error);
            if (!attached.error) setName("");
        });
    }

    return (
        <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">Labels</p>
            {allLabels.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {allLabels.map((l) => {
                        const on = selectedIds.includes(l.id);
                        return (
                            <button
                                key={l.id}
                                type="button"
                                disabled={pending}
                                aria-pressed={on}
                                onClick={() => toggle(l.id, !on)}
                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs ${on ? "bg-accent font-medium" : "hover:bg-accent"
                                    }`}
                                style={on ? { borderColor: l.color } : undefined}
                            >
                                <span
                                    className="h-2 w-2 rounded-full"
                                    style={{ background: l.color }}
                                    aria-hidden
                                />
                                {l.name}
                            </button>
                        );
                    })}
                </div>
            )}
            <form onSubmit={create} className="flex flex-wrap gap-2">
                <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="New label..."
                    maxLength={40}
                    className="min-w-32 flex-1"
                    aria-label="New label name"
                />
                <select
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="h-9 rounded-md border bg-background px-2 text-sm"
                    aria-label="Label color"
                >
                    {COLORS.map((c, i) => (
                        <option key={c} value={c} style={{ color: c }}>
                            ● Color {i + 1}
                        </option>
                    ))}
                </select>
                <Button type="submit" size="icon" disabled={pending} aria-label="Create label">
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
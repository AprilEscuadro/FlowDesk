"use client";

import { useActionState, useEffect, useRef } from "react";
import { createTask } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function TaskForm() {
    const [state, action, pending] = useActionState(createTask, undefined);
    const formRef = useRef<HTMLFormElement>(null);

    useEffect(() => {
        if (state?.success) formRef.current?.reset();
    }, [state]);

    return (
        <form ref={formRef} action={action} className="space-y-2">
            <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                    name="title"
                    placeholder="Add a task..."
                    required
                    maxLength={200}
                    className="flex-1"
                />
                <select
                    name="priority"
                    defaultValue="medium"
                    className="h-9 rounded-md border bg-background px-3 text-sm"
                    aria-label="Priority"
                >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                </select>
                <Input name="dueDate" type="date" className="sm:w-40" aria-label="Due date" />
                <Button type="submit" disabled={pending}>
                    {pending ? "Adding..." : "Add"}
                </Button>
            </div>
            {state?.error && (
                <p className="text-sm text-red-600" role="alert">
                    {state.error}
                </p>
            )}
        </form>
    );
}
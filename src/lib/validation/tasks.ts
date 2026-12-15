import { z } from "zod";

export const taskSchema = z.object({
    title: z.string().trim().min(1, "Please enter a task title.").max(200),
    priority: z.enum(["low", "medium", "high", "urgent"]),
    dueDate: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .optional(),
    projectId: z.string().uuid().optional(),
});

export const updateTaskSchema = taskSchema.extend({
    id: z.string().uuid(),
    description: z.string().trim().max(2000),
    status: z.enum(["todo", "in_progress", "waiting", "completed"]),
});

export const checklistItemSchema = z.object({
    taskId: z.string().uuid(),
    title: z.string().trim().min(1, "Please enter an item.").max(200),
});

export const labelSchema = z.object({
    name: z.string().trim().min(1, "Please enter a label name.").max(40),
    color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Pick a valid color."),
});

export const idSchema = z.string().uuid();
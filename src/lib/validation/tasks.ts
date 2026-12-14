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
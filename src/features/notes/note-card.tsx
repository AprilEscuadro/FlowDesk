"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { deleteNote, updateNote } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DeleteButton } from "@/components/shared/delete-button";

const areaCls =
    "min-h-28 w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function NoteCard({
    note,
}: {
    note: { id: string; title: string; content: string };
}) {
    const [editing, setEditing] = useState(false);

    if (editing) {
        return (
            <form
                action={async (fd) => {
                    await updateNote(fd);
                    setEditing(false);
                }}
                className="space-y-2 rounded-2xl border bg-card p-4"
            >
                <input type="hidden" name="id" value={note.id} />
                <Input name="title" defaultValue={note.title} placeholder="Title" maxLength={120} />
                <textarea name="content" defaultValue={note.content} className={areaCls} />
                <div className="flex gap-2">
                    <Button type="submit" size="sm">Save</Button>
                    <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(false)}>
                        Cancel
                    </Button>
                </div>
            </form>
        );
    }

    return (
        <article className="flex flex-col rounded-2xl border bg-card p-4">
            <h3 className="font-semibold">{note.title || "Untitled"}</h3>
            <p className="mt-1 flex-1 whitespace-pre-wrap text-sm text-muted-foreground">
                {note.content}
            </p>
            <div className="mt-3 flex justify-end gap-1">
                <Button variant="ghost" size="icon" aria-label="Edit note" onClick={() => setEditing(true)}>
                    <Pencil className="h-4 w-4" />
                </Button>
                <DeleteButton
                    action={() => deleteNote(note.id)}
                    label="Delete note"
                    confirmText="Delete this note?"
                />
            </div>
        </article>
    );
}
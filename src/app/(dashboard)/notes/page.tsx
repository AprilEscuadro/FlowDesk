import { createClient } from "@/lib/supabase/server";
import { createNote } from "@/features/notes/actions";
import { NoteCard } from "@/features/notes/note-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default async function NotesPage() {
    const supabase = await createClient();
    const { data: notes } = await supabase
        .from("notes")
        .select("id, title, content")
        .order("updated_at", { ascending: false });

    return (
        <div className="mx-auto max-w-5xl space-y-6">
            <h1 className="text-2xl font-semibold">Notes</h1>

            <form action={createNote} className="space-y-2 rounded-2xl border bg-card p-4">
                <Input name="title" placeholder="Title" maxLength={120} />
                <textarea
                    name="content"
                    placeholder="Write something..."
                    className="min-h-24 w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                <Button type="submit">Save note</Button>
            </form>

            {(notes ?? []).length === 0 ? (
                <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                    No notes yet. Jot down your first idea above.
                </p>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {(notes ?? []).map((n) => (
                        <NoteCard key={n.id} note={n} />
                    ))}
                </div>
            )}
        </div>
    );
}
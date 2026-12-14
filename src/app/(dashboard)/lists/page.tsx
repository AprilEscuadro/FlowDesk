import { createClient } from "@/lib/supabase/server";
import { createList } from "@/features/lists/actions";
import { ListCard } from "@/features/lists/list-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default async function ListsPage() {
    const supabase = await createClient();
    const { data } = await supabase
        .from("lists")
        .select("id, name, list_items(id, text, checked, created_at)")
        .order("created_at", { ascending: false });

    const lists = (data ?? []).map((l) => ({
        id: l.id as string,
        name: l.name as string,
        items: ((l.list_items ?? []) as { id: string; text: string; checked: boolean; created_at: string }[])
            .sort((a, b) => a.created_at.localeCompare(b.created_at)),
    }));

    return (
        <div className="mx-auto max-w-5xl space-y-6">
            <h1 className="text-2xl font-semibold">Lists</h1>
            <form action={createList} className="flex gap-2 rounded-2xl border bg-card p-4">
                <Input name="name" placeholder="New list (e.g. Groceries)" required maxLength={100} />
                <Button type="submit">Create</Button>
            </form>

            {lists.length === 0 ? (
                <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                    No lists yet. Try creating a grocery list.
                </p>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {lists.map((l) => (
                        <ListCard key={l.id} list={l} />
                    ))}
                </div>
            )}
        </div>
    );
}
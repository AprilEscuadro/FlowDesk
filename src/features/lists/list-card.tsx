"use client";

import { useTransition } from "react";
import { Plus } from "lucide-react";
import {
    addListItem,
    deleteList,
    deleteListItem,
    toggleListItem,
} from "./actions";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DeleteButton } from "@/components/shared/delete-button";

type Item = { id: string; text: string; checked: boolean };

export function ListCard({
    list,
}: {
    list: { id: string; name: string; items: Item[] };
}) {
    const [pending, start] = useTransition();
    const done = list.items.filter((i) => i.checked).length;

    return (
        <section className="space-y-3 rounded-2xl border bg-card p-4">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="font-semibold">{list.name}</h2>
                    <p className="text-xs text-muted-foreground">
                        {done} of {list.items.length} checked
                    </p>
                </div>
                <DeleteButton
                    action={() => deleteList(list.id)}
                    label={`Delete list ${list.name}`}
                    confirmText={`Delete list "${list.name}" and all its items?`}
                />
            </div>

            <ul className="space-y-1">
                {list.items.map((i) => (
                    <li key={i.id} className="flex items-center gap-2">
                        <Checkbox
                            checked={i.checked}
                            disabled={pending}
                            aria-label={i.text}
                            onCheckedChange={(v) => start(() => toggleListItem(i.id, v === true))}
                        />
                        <span
                            className={`flex-1 text-sm ${i.checked ? "text-muted-foreground line-through" : ""
                                }`}
                        >
                            {i.text}
                        </span>
                        <DeleteButton
                            action={() => deleteListItem(i.id)}
                            label={`Remove ${i.text}`}
                            confirmText={`Remove "${i.text}"?`}
                        />
                    </li>
                ))}
            </ul>

            <form action={addListItem} className="flex gap-2">
                <input type="hidden" name="listId" value={list.id} />
                <Input name="text" placeholder="Add item..." required maxLength={200} />
                <Button type="submit" size="icon" aria-label="Add item">
                    <Plus className="h-4 w-4" />
                </Button>
            </form>
        </section>
    );
}
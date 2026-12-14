"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DeleteButton({
    action,
    label,
    confirmText,
}: {
    action: () => Promise<void>;
    label: string;
    confirmText: string;
}) {
    const [pending, start] = useTransition();
    return (
        <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={pending}
            aria-label={label}
            onClick={() => {
                if (window.confirm(confirmText)) start(() => action());
            }}
        >
            <Trash2 className="h-4 w-4" />
        </Button>
    );
}
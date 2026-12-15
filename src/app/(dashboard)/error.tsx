"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

// Shows inside the app shell, so the sidebar and top bar stay on screen.
export default function DashboardError({
    error,
    retry,
}: {
    error: unknown;
    retry: () => void;
}) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-2xl border border-dashed p-10 text-center">
            <h1 className="text-xl font-semibold">This page could not load</h1>
            <p className="text-sm text-muted-foreground">
                Something went wrong while loading your data. Please try again.
            </p>
            <Button onClick={() => retry()}>Try again</Button>
        </div>
    );
}
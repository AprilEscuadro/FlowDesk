"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Error({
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
        <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
            <h1 className="text-2xl font-semibold">Something went wrong</h1>
            <p className="max-w-sm text-sm text-muted-foreground">
                An unexpected error happened. Your data is safe. Please try again.
            </p>
            <Button onClick={() => retry()}>Try again</Button>
        </main>
    );
}
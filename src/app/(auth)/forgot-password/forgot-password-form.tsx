"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordReset } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

export function ForgotPasswordForm({ expired = false }: { expired?: boolean }) {
    const [state, action, pending] = useActionState(requestPasswordReset, undefined);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Forgot password</CardTitle>
                <CardDescription>We will email you a link to set a new one.</CardDescription>
            </CardHeader>
            <CardContent>
                {expired && !state?.message && (
                    <p className="mb-4 text-sm text-red-600" role="alert">
                        That link has expired or was already used. Request a new one below.
                    </p>
                )}
                <form action={action} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" name="email" type="email" required autoComplete="email" />
                    </div>
                    {state?.error && (
                        <p className="text-sm text-red-600" role="alert">{state.error}</p>
                    )}
                    {state?.message && (
                        <p className="text-sm text-green-700" role="status">{state.message}</p>
                    )}
                    <Button type="submit" className="w-full" disabled={pending}>
                        {pending ? "Sending..." : "Send reset link"}
                    </Button>
                </form>
                <p className="mt-4 text-center text-sm text-muted-foreground">
                    <Link href="/login" className="underline">Back to log in</Link>
                </p>
            </CardContent>
        </Card>
    );
}
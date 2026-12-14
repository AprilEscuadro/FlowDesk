"use client";

import { useActionState } from "react";
import { updatePassword } from "@/features/auth/actions";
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

export default function ResetPasswordPage() {
    const [state, action, pending] = useActionState(updatePassword, undefined);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Set a new password</CardTitle>
                <CardDescription>Use at least 8 characters.</CardDescription>
            </CardHeader>
            <CardContent>
                <form action={action} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="password">New password</Label>
                        <Input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="confirm">Confirm password</Label>
                        <Input id="confirm" name="confirm" type="password" required minLength={8} autoComplete="new-password" />
                    </div>
                    {state?.error && (
                        <p className="text-sm text-red-600" role="alert">{state.error}</p>
                    )}
                    <Button type="submit" className="w-full" disabled={pending}>
                        {pending ? "Saving..." : "Save password"}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
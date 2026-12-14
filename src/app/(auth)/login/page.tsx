"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login } from "@/features/auth/actions";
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

export default function LoginPage() {
    const [state, action, pending] = useActionState(login, undefined);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Welcome back</CardTitle>
                <CardDescription>Log in to your FlowDesk workspace.</CardDescription>
            </CardHeader>
            <CardContent>
                <form action={action} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" name="email" type="email" required autoComplete="email" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <Input id="password" name="password" type="password" required autoComplete="current-password" />
                    </div>
                    <p className="text-right text-sm">
                        <Link href="/forgot-password" className="underline">Forgot password?</Link>
                    </p>
                    {state?.error && (
                        <p className="text-sm text-red-600" role="alert">{state.error}</p>
                    )}
                    <Button type="submit" className="w-full" disabled={pending}>
                        {pending ? "Logging in..." : "Log in"}
                    </Button>
                </form>
                <p className="mt-4 text-center text-sm text-muted-foreground">
                    No account yet?{" "}
                    <Link href="/register" className="underline">Sign up</Link>
                </p>
            </CardContent>
        </Card>
    );
}
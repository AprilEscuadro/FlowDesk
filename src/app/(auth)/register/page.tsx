"use client";

import Link from "next/link";
import { useActionState } from "react";
import { register } from "@/features/auth/actions";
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

export default function RegisterPage() {
    const [state, action, pending] = useActionState(register, undefined);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Create your account</CardTitle>
                <CardDescription>One workspace for your whole life.</CardDescription>
            </CardHeader>
            <CardContent>
                <form action={action} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="displayName">Name</Label>
                        <Input id="displayName" name="displayName" required autoComplete="name" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" name="email" type="email" required autoComplete="email" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <Input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" />
                    </div>
                    {state?.error && (
                        <p className="text-sm text-red-600" role="alert">{state.error}</p>
                    )}
                    {state?.message && (
                        <p className="text-sm text-green-700" role="status">{state.message}</p>
                    )}
                    <Button type="submit" className="w-full" disabled={pending}>
                        {pending ? "Creating account..." : "Sign up"}
                    </Button>
                </form>
                <p className="mt-4 text-center text-sm text-muted-foreground">
                    Already have an account?{" "}
                    <Link href="/login" className="underline">Log in</Link>
                </p>
            </CardContent>
        </Card>
    );
}
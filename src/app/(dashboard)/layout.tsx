import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    return (
        <div className="min-h-screen">
            <header className="flex items-center justify-between border-b px-6 py-3">
                <nav className="flex items-center gap-4">
                    <span className="font-semibold">FlowDesk</span>
                    <Link href="/home" className="text-sm text-muted-foreground hover:text-foreground">Home</Link>
                    <Link href="/tasks" className="text-sm text-muted-foreground hover:text-foreground">Tasks</Link>
                </nav>
                <form action={signOut}>
                    <Button variant="outline" size="sm" type="submit">Log out</Button>
                </form>
            </header>
            <main className="p-6">{children}</main>
        </div>
    );
}
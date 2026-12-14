import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";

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
                <span className="font-semibold">FlowDesk</span>
                <form action={signOut}>
                    <Button variant="outline" size="sm" type="submit">Log out</Button>
                </form>
            </header>
            <main className="p-6">{children}</main>
        </div>
    );
}
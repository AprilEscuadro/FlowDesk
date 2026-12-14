import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/layout/app-shell";
import { todayStr } from "@/lib/utils/dates";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    const [{ data: profile }, { count }] = await Promise.all([
        supabase.from("profiles").select("display_name").eq("id", user.id).single(),
        supabase
            .from("tasks")
            .select("id", { count: "exact", head: true })
            .lt("due_date", todayStr())
            .neq("status", "completed")
            .neq("status", "archived"),
    ]);

    return (
        <AppShell
            displayName={profile?.display_name || user.email || "You"}
            overdueCount={count ?? 0}
        >
            {children}
        </AppShell>
    );
}
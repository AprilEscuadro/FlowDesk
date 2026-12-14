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

    const today = todayStr();
    const [profile, overdue] = await Promise.all([
        supabase.from("profiles").select("display_name").eq("id", user.id).single(),
        supabase
            .from("tasks")
            .select("id", { count: "exact", head: true })
            .neq("status", "completed")
            .neq("status", "archived")
            .lt("due_date", today),
    ]);

    return (
        <AppShell
            displayName={profile.data?.display_name || "there"}
            overdueCount={overdue.count ?? 0}
        >
            {children}
        </AppShell>
    );
}
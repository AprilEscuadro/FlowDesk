import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/layout/app-shell";
import { PrefsProvider } from "@/components/prefs-provider";
import { getPrefs } from "@/lib/prefs";
import { todayStr } from "@/lib/utils/dates";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const prefs = await getPrefs();
    if (!prefs) redirect("/login");

    const supabase = await createClient();
    const today = todayStr(prefs.timezone);
    const overdue = await supabase
        .from("tasks")
        .select("id", { count: "exact", head: true })
        .neq("status", "completed")
        .neq("status", "archived")
        .lt("due_date", today);

    return (
        <AppShell
            displayName={prefs.displayName || "there"}
            overdueCount={overdue.count ?? 0}
        >
            <PrefsProvider value={{ dateFormat: prefs.dateFormat }}>
                {children}
            </PrefsProvider>
        </AppShell>
    );
}
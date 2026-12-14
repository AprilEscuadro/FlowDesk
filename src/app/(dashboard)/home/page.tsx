import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    const { data: profile } = await supabase
        .from("profiles")
        .select("display_name")
        .eq("id", user!.id)
        .single();

    const { data: workspaces } = await supabase
        .from("workspaces")
        .select("id, name");

    return (
        <div className="space-y-2">
            <h1 className="text-2xl font-semibold">
                Hello, {profile?.display_name ?? "there"}!
            </h1>
            <p className="text-muted-foreground">
                Workspaces: {workspaces?.map((w) => w.name).join(", ") || "none"}
            </p>
        </div>
    );
}
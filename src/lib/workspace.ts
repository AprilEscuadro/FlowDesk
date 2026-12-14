import { createClient } from "@/lib/supabase/server";

export async function getContext() {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: ws } = await supabase
        .from("workspaces")
        .select("id")
        .eq("is_personal", true)
        .limit(1)
        .single();
    if (!ws) return null;

    return { supabase, user, workspaceId: ws.id as string };
}
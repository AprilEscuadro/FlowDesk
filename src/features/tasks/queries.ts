import { createClient } from "@/lib/supabase/server";

export async function getPersonalWorkspaceId() {
    const supabase = await createClient();
    const { data } = await supabase
        .from("workspaces")
        .select("id")
        .eq("is_personal", true)
        .limit(1)
        .single();
    return data?.id ?? null;
}
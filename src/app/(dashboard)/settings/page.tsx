import { createClient } from "@/lib/supabase/server";
import { updateProfile } from "@/features/settings/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default async function SettingsPage() {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    const { data: profile } = await supabase
        .from("profiles")
        .select("display_name")
        .eq("id", user!.id)
        .single();

    return (
        <div className="mx-auto max-w-lg space-y-6">
            <h1 className="text-2xl font-semibold">Settings</h1>
            <form action={updateProfile} className="space-y-4 rounded-2xl border bg-card p-6">
                <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" value={user?.email ?? ""} disabled readOnly />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="displayName">Display name</Label>
                    <Input
                        id="displayName"
                        name="displayName"
                        defaultValue={profile?.display_name ?? ""}
                        required
                        maxLength={60}
                    />
                </div>
                <Button type="submit">Save changes</Button>
                <p className="text-xs text-muted-foreground">
                    Use the sun/moon button in the top bar to switch between light and dark mode.
                </p>
            </form>
        </div>
    );
}
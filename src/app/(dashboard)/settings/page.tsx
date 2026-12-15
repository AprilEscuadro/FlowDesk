import { redirect } from "next/navigation";
import {
    AppearanceCard,
    EmailForm,
    PasswordForm,
    PreferencesForm,
    ProfileForm,
} from "@/features/settings/settings-forms";
import { getPrefs } from "@/lib/prefs";
import pkg from "../../../../package.json";

export default async function SettingsPage() {
    const prefs = await getPrefs();
    if (!prefs) redirect("/login");

    // Every timezone the server knows, plus the saved one in case it is unusual.
    const timeZones = Intl.supportedValuesOf("timeZone");
    if (!timeZones.includes(prefs.timezone)) timeZones.unshift(prefs.timezone);

    return (
        <div className="mx-auto max-w-lg space-y-6">
            <h1 className="text-2xl font-semibold">Settings</h1>
            <ProfileForm prefs={prefs} />
            <EmailForm email={prefs.email} />
            <PreferencesForm prefs={prefs} timeZones={timeZones} />
            <AppearanceCard />
            <PasswordForm />
            <p className="text-center text-xs text-muted-foreground">
                FlowDesk v{pkg.version}
            </p>
        </div>
    );
}
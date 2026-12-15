"use client";

import { useActionState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";
import {
    changeEmail,
    changePassword,
    updatePreferences,
    updateProfile,
} from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    DATE_FORMATS,
    LANDING_PAGES,
    LOCALES,
} from "@/lib/validation/settings";
import type { Prefs } from "@/lib/prefs";

const selectCls = "h-9 w-full rounded-md border bg-background px-3 text-sm";
const cardCls = "space-y-4 rounded-2xl border bg-card p-6";

function Feedback({ state }: { state: { error?: string; message?: string } | undefined }) {
    if (state?.error) {
        return (
            <p className="text-sm text-red-500" role="alert">
                {state.error}
            </p>
        );
    }
    if (state?.message) {
        return (
            <p className="text-sm text-green-600 dark:text-green-400" role="status">
                {state.message}
            </p>
        );
    }
    return null;
}

export function ProfileForm({ prefs }: { prefs: Prefs }) {
    const [state, action, pending] = useActionState(updateProfile, undefined);

    return (
        <form action={action} className={cardCls}>
            <div>
                <h2 className="font-semibold">My profile</h2>
                <p className="text-sm text-muted-foreground">
                    How your name appears around FlowDesk.
                </p>
            </div>
            <div className="space-y-2">
                <Label htmlFor="displayName">Display name</Label>
                <Input
                    id="displayName"
                    name="displayName"
                    defaultValue={prefs.displayName}
                    required
                    maxLength={60}
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="username">Username (optional)</Label>
                <Input
                    id="username"
                    name="username"
                    defaultValue={prefs.username}
                    maxLength={20}
                    placeholder="e.g. april_e"
                    autoCapitalize="none"
                    autoCorrect="off"
                />
                <p className="text-xs text-muted-foreground">
                    3-20 letters, numbers or underscores.
                </p>
            </div>
            <div className="space-y-2">
                <Label htmlFor="bio">Bio (optional)</Label>
                <textarea
                    id="bio"
                    name="bio"
                    defaultValue={prefs.bio}
                    maxLength={300}
                    className="min-h-20 w-full rounded-md border bg-background px-3 py-2 text-sm"
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="locale">Preferred language</Label>
                <select id="locale" name="locale" defaultValue={prefs.locale} className={selectCls}>
                    {LOCALES.map(([value, label]) => (
                        <option key={value} value={value}>
                            {label}
                        </option>
                    ))}
                </select>
                <p className="text-xs text-muted-foreground">
                    Saved for later. FlowDesk is English-only for now.
                </p>
            </div>
            <Feedback state={state} />
            <div className="flex gap-2">
                <Button type="submit" disabled={pending}>
                    {pending ? "Saving..." : "Save changes"}
                </Button>
                <Button type="reset" variant="ghost">
                    Cancel
                </Button>
            </div>
        </form>
    );
}

export function EmailForm({ email }: { email: string }) {
    const [state, action, pending] = useActionState(changeEmail, undefined);

    return (
        <form action={action} className={cardCls}>
            <div>
                <h2 className="font-semibold">Email</h2>
                <p className="text-sm text-muted-foreground">
                    We send a confirmation link before the change takes effect.
                </p>
            </div>
            <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <Input
                    id="email"
                    name="email"
                    type="email"
                    defaultValue={email}
                    required
                    autoComplete="email"
                />
            </div>
            <Feedback state={state} />
            <Button type="submit" disabled={pending}>
                {pending ? "Sending..." : "Change email"}
            </Button>
        </form>
    );
}

export function PasswordForm() {
    const [state, action, pending] = useActionState(changePassword, undefined);

    return (
        <form action={action} className={cardCls}>
            <div>
                <h2 className="font-semibold">Password</h2>
                <p className="text-sm text-muted-foreground">Use at least 8 characters.</p>
            </div>
            <div className="space-y-2">
                <Label htmlFor="password">New password</Label>
                <Input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="confirm">Confirm new password</Label>
                <Input id="confirm" name="confirm" type="password" required minLength={8} autoComplete="new-password" />
            </div>
            <Feedback state={state} />
            <Button type="submit" disabled={pending}>
                {pending ? "Saving..." : "Change password"}
            </Button>
        </form>
    );
}

export function PreferencesForm({
    prefs,
    timeZones,
}: {
    prefs: Prefs;
    timeZones: string[];
}) {
    const [state, action, pending] = useActionState(updatePreferences, undefined);

    return (
        <form action={action} className={cardCls}>
            <div>
                <h2 className="font-semibold">Preferences</h2>
                <p className="text-sm text-muted-foreground">
                    Controls what &quot;today&quot; means, how calendars and dates look, and
                    where you land after logging in.
                </p>
            </div>
            <div className="space-y-2">
                <Label htmlFor="timezone">Timezone</Label>
                <select id="timezone" name="timezone" defaultValue={prefs.timezone} className={selectCls}>
                    {timeZones.map((tz) => (
                        <option key={tz} value={tz}>
                            {tz}
                        </option>
                    ))}
                </select>
            </div>
            <div className="space-y-2">
                <Label htmlFor="weekStartsOn">First day of the week</Label>
                <select
                    id="weekStartsOn"
                    name="weekStartsOn"
                    defaultValue={String(prefs.weekStartsOn)}
                    className={selectCls}
                >
                    <option value="0">Sunday</option>
                    <option value="1">Monday</option>
                </select>
            </div>
            <div className="space-y-2">
                <Label htmlFor="dateFormat">Date format</Label>
                <select id="dateFormat" name="dateFormat" defaultValue={prefs.dateFormat} className={selectCls}>
                    {DATE_FORMATS.map(([value, example]) => (
                        <option key={value} value={value}>
                            {example}
                        </option>
                    ))}
                </select>
            </div>
            <div className="space-y-2">
                <Label htmlFor="landingPage">Open this page after login</Label>
                <select
                    id="landingPage"
                    name="landingPage"
                    defaultValue={prefs.landingPage}
                    className={selectCls}
                >
                    {LANDING_PAGES.map(([value, label]) => (
                        <option key={value} value={value}>
                            {label}
                        </option>
                    ))}
                </select>
            </div>
            <Feedback state={state} />
            <div className="flex gap-2">
                <Button type="submit" disabled={pending}>
                    {pending ? "Saving..." : "Save preferences"}
                </Button>
                <Button type="reset" variant="ghost">
                    Cancel
                </Button>
            </div>
        </form>
    );
}

const THEMES = [
    ["light", "Light", Sun],
    ["dark", "Dark", Moon],
    ["system", "System", Monitor],
] as const;

const noopSubscribe = () => () => { };

export function AppearanceCard() {
    const { theme, setTheme } = useTheme();
    // next-themes only knows the saved theme after the page loads in the browser.
    const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);

    return (
        <section className={cardCls}>
            <div>
                <h2 className="font-semibold">Appearance</h2>
                <p className="text-sm text-muted-foreground">
                    System follows your device&apos;s light or dark setting.
                </p>
            </div>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Theme">
                {THEMES.map(([value, label, Icon]) => {
                    const on = mounted && theme === value;
                    return (
                        <Button
                            key={value}
                            type="button"
                            role="radio"
                            aria-checked={on}
                            variant={on ? "default" : "outline"}
                            onClick={() => setTheme(value)}
                        >
                            <Icon className="h-4 w-4" />
                            {label}
                        </Button>
                    );
                })}
            </div>
        </section>
    );
}
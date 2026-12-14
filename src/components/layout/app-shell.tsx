"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
    Bell,
    CalendarDays,
    FolderKanban,
    LayoutDashboard,
    ListChecks,
    ListTodo,
    LogOut,
    Menu,
    NotebookPen,
    Search,
    Settings,
    Sunrise,
} from "lucide-react";
import { signOut } from "@/features/auth/actions";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const groups = [
    {
        label: "Dashboard",
        items: [
            { href: "/home", label: "Home", icon: LayoutDashboard },
            { href: "/calendar", label: "Calendar", icon: CalendarDays },
        ],
    },
    {
        label: "Productivity Hub",
        items: [
            { href: "/tasks", label: "Tasks", icon: ListTodo },
            { href: "/my-day", label: "My Day", icon: Sunrise },
            { href: "/projects", label: "Projects", icon: FolderKanban },
            { href: "/lists", label: "Lists", icon: ListChecks },
            { href: "/notes", label: "Notes", icon: NotebookPen },
        ],
    },
    {
        label: "Account",
        items: [{ href: "/settings", label: "Settings", icon: Settings }],
    },
];

export function AppShell({
    displayName,
    overdueCount,
    children,
}: {
    displayName: string;
    overdueCount: number;
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const [open, setOpen] = useState(false);

    return (
        <div className="min-h-screen bg-background text-foreground">
            <aside
                className={`fixed inset-y-0 left-0 z-40 w-64 overflow-y-auto border-r bg-card p-4 transition-transform md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                <div className="flex items-center gap-2 px-2 pb-6">
                    <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary font-bold text-primary-foreground">
                        F
                    </div>
                    <span className="text-lg font-semibold">FlowDesk</span>
                </div>
                <nav className="space-y-6">
                    {groups.map((g) => (
                        <div key={g.label}>
                            <p className="px-2 pb-2 text-xs uppercase tracking-wide text-muted-foreground">
                                {g.label}
                            </p>
                            <ul className="space-y-1">
                                {g.items.map(({ href, label, icon: Icon }) => {
                                    const active =
                                        pathname === href || pathname.startsWith(href + "/");
                                    return (
                                        <li key={href}>
                                            <Link
                                                href={href}
                                                onClick={() => setOpen(false)}
                                                className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors ${active
                                                        ? "bg-primary text-primary-foreground"
                                                        : "text-muted-foreground hover:bg-accent hover:text-foreground"
                                                    }`}
                                            >
                                                <Icon className="h-5 w-5" />
                                                {label}
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ))}
                </nav>
            </aside>

            {open && (
                <div
                    className="fixed inset-0 z-30 bg-black/50 md:hidden"
                    onClick={() => setOpen(false)}
                />
            )}

            <div className="md:pl-64">
                <header className="sticky top-0 z-20 flex items-center gap-3 border-b bg-background/80 px-4 py-3 backdrop-blur">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="md:hidden"
                        aria-label="Open menu"
                        onClick={() => setOpen(true)}
                    >
                        <Menu className="h-5 w-5" />
                    </Button>

                    <form action="/tasks" method="get" className="relative max-w-md flex-1">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            name="q"
                            placeholder="Search tasks..."
                            className="rounded-xl pl-9"
                        />
                    </form>

                    <div className="ml-auto flex items-center gap-1">
                        <ThemeToggle />
                        <Link
                            href="/tasks?filter=overdue"
                            aria-label={`${overdueCount} overdue tasks`}
                            className="relative inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-accent"
                        >
                            <Bell className="h-5 w-5" />
                            {overdueCount > 0 && (
                                <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-medium text-white">
                                    {overdueCount}
                                </span>
                            )}
                        </Link>
                        <div
                            className="mx-1 grid h-9 w-9 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
                            title={displayName}
                        >
                            {displayName.slice(0, 1).toUpperCase() || "?"}
                        </div>
                        <form action={signOut}>
                            <Button variant="ghost" size="icon" type="submit" aria-label="Log out">
                                <LogOut className="h-5 w-5" />
                            </Button>
                        </form>
                    </div>
                </header>
                <main className="p-4 md:p-8">{children}</main>
            </div>
        </div>
    );
}
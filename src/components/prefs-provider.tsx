"use client";

import { createContext, useContext } from "react";
import type { DateFormat } from "@/lib/utils/dates";

type ClientPrefs = { dateFormat: DateFormat };

const PrefsContext = createContext<ClientPrefs>({ dateFormat: "mdy" });

/** Gives client components the few preferences they need (date format). */
export function PrefsProvider({
    value,
    children,
}: {
    value: ClientPrefs;
    children: React.ReactNode;
}) {
    return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export const usePrefs = () => useContext(PrefsContext);
export const DEFAULT_TZ = "Asia/Manila";
export type DateFormat = "mdy" | "dmy" | "iso";

export const pad = (n: number) => String(n).padStart(2, "0");

export function isValidTimeZone(tz: string) {
    try {
        new Intl.DateTimeFormat("en-US", { timeZone: tz });
        return true;
    } catch {
        return false;
    }
}

/** Today's date as YYYY-MM-DD in the given timezone. */
export function todayStr(tz: string = DEFAULT_TZ, d: Date = new Date()) {
    return d.toLocaleDateString("en-CA", { timeZone: tz });
}

export function greeting(tz: string = DEFAULT_TZ) {
    const h =
        Number(
            new Date().toLocaleString("en-US", {
                timeZone: tz,
                hour: "numeric",
                hour12: false,
            })
        ) % 24;
    return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

/** Short date for a YYYY-MM-DD string, in the person's chosen format. */
export function prettyDate(s: string, format: DateFormat = "mdy") {
    if (format === "iso") return s;
    return new Date(`${s}T00:00:00Z`).toLocaleDateString(
        format === "dmy" ? "en-GB" : "en-US",
        { month: "short", day: "numeric", timeZone: "UTC" }
    );
}

export function longDate(s: string) {
    return new Date(`${s}T00:00:00Z`).toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        timeZone: "UTC",
    });
}

export function monthRange(year: number, month0: number) {
    const last = new Date(Date.UTC(year, month0 + 1, 0)).getUTCDate();
    return {
        start: `${year}-${pad(month0 + 1)}-01`,
        end: `${year}-${pad(month0 + 1)}-${pad(last)}`,
    };
}

export function shiftMonth(year: number, month0: number, delta: number) {
    const d = new Date(Date.UTC(year, month0 + delta, 1));
    return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`;
}
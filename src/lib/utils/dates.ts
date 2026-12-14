export const TZ = "Asia/Manila";
export const pad = (n: number) => String(n).padStart(2, "0");

export function todayStr(d: Date = new Date()) {
    return d.toLocaleDateString("en-CA", { timeZone: TZ }); // YYYY-MM-DD
}

export function greeting() {
    const h =
        Number(
            new Date().toLocaleString("en-US", {
                timeZone: TZ,
                hour: "numeric",
                hour12: false,
            })
        ) % 24;
    return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export function prettyDate(s: string) {
    return new Date(`${s}T00:00:00Z`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
    });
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
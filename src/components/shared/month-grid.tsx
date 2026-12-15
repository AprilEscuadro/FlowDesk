import { pad } from "@/lib/utils/dates";

const WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function MonthGrid({
    year,
    month0,
    today,
    counts = {},
    weekStartsOn = 0,
    compact = false,
}: {
    year: number;
    month0: number;
    today: string;
    counts?: Record<string, number>;
    /** 0 = Sunday first, 1 = Monday first */
    weekStartsOn?: 0 | 1;
    compact?: boolean;
}) {
    const startDow =
        (new Date(Date.UTC(year, month0, 1)).getUTCDay() - weekStartsOn + 7) % 7;
    const weekdays = [...WEEK.slice(weekStartsOn), ...WEEK.slice(0, weekStartsOn)];
    const days = new Date(Date.UTC(year, month0 + 1, 0)).getUTCDate();
    const cells: (number | null)[] = [
        ...Array.from({ length: startDow }, () => null),
        ...Array.from({ length: days }, (_, i) => i + 1),
    ];

    return (
        <div>
            <div className="mb-1 grid grid-cols-7 text-center text-xs text-muted-foreground">
                {weekdays.map((w) => (
                    <div key={w}>{w}</div>
                ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
                {cells.map((d, i) => {
                    if (d === null) return <div key={`e${i}`} />;
                    const key = `${year}-${pad(month0 + 1)}-${pad(d)}`;
                    const isToday = key === today;
                    const n = counts[key] ?? 0;
                    return (
                        <div
                            key={key}
                            className={`flex flex-col items-center justify-center rounded-lg border text-sm ${compact ? "h-9" : "h-16 sm:h-20"
                                } ${isToday
                                    ? "border-primary bg-primary text-primary-foreground"
                                    : "bg-card"
                                }`}
                        >
                            <span>{d}</span>
                            {n > 0 && (
                                <span
                                    className={`mt-0.5 rounded-full px-1.5 text-[10px] ${isToday
                                        ? "bg-primary-foreground/25"
                                        : "bg-primary/15 text-primary"
                                        }`}
                                >
                                    {n}
                                </span>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
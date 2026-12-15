import { describe, expect, it } from "vitest";
import {
    isValidTimeZone,
    monthRange,
    prettyDate,
    shiftMonth,
    todayStr,
} from "./dates";

describe("todayStr", () => {
    // 2026-12-15 20:00 UTC is already the 16th in Manila (UTC+8)
    const moment = new Date("2026-12-15T20:00:00Z");

    it("uses the given timezone", () => {
        expect(todayStr("Asia/Manila", moment)).toBe("2026-12-16");
        expect(todayStr("America/Los_Angeles", moment)).toBe("2026-12-15");
    });
});

describe("isValidTimeZone", () => {
    it("accepts real zones and rejects nonsense", () => {
        expect(isValidTimeZone("Asia/Manila")).toBe(true);
        expect(isValidTimeZone("Mars/Olympus")).toBe(false);
    });
});

describe("prettyDate", () => {
    it("formats by preference", () => {
        expect(prettyDate("2026-12-15", "mdy")).toBe("Dec 15");
        expect(prettyDate("2026-12-15", "dmy")).toBe("15 Dec");
        expect(prettyDate("2026-12-15", "iso")).toBe("2026-12-15");
    });
});

describe("month helpers", () => {
    it("finds the first and last day", () => {
        expect(monthRange(2026, 1)).toEqual({ start: "2026-02-01", end: "2026-02-28" });
        expect(monthRange(2028, 1).end).toBe("2028-02-29");
    });

    it("shifts across a year boundary", () => {
        expect(shiftMonth(2026, 11, 1)).toBe("2027-01");
        expect(shiftMonth(2026, 0, -1)).toBe("2025-12");
    });
});
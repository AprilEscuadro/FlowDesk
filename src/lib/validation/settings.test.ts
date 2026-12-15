import { describe, expect, it } from "vitest";
import { preferencesSchema, profileSchema } from "./settings";

const goodProfile = { displayName: "April", username: "", bio: "", locale: "en" };

describe("profileSchema", () => {
    it("accepts an empty username", () => {
        expect(profileSchema.safeParse(goodProfile).success).toBe(true);
    });

    it("lower-cases the username", () => {
        const r = profileSchema.safeParse({ ...goodProfile, username: "April_E" });
        expect(r.success && r.data.username).toBe("april_e");
    });

    it("rejects bad usernames", () => {
        for (const username of ["ab", "has space", "way_too_long_for_a_username", "a-b-c"]) {
            expect(profileSchema.safeParse({ ...goodProfile, username }).success).toBe(false);
        }
    });

    it("requires a name and caps the bio", () => {
        expect(profileSchema.safeParse({ ...goodProfile, displayName: "  " }).success).toBe(false);
        expect(profileSchema.safeParse({ ...goodProfile, bio: "x".repeat(301) }).success).toBe(false);
    });
});

describe("preferencesSchema", () => {
    const good = {
        timezone: "Asia/Manila",
        weekStartsOn: "1",
        dateFormat: "mdy",
        landingPage: "/tasks",
    };

    it("turns week start into a number", () => {
        const r = preferencesSchema.safeParse(good);
        expect(r.success && r.data.weekStartsOn).toBe(1);
    });

    it("rejects an unknown timezone or landing page", () => {
        expect(preferencesSchema.safeParse({ ...good, timezone: "Nowhere/City" }).success).toBe(false);
        expect(preferencesSchema.safeParse({ ...good, landingPage: "https://evil.example" }).success).toBe(false);
    });
});
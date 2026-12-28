import { describe, expect, it } from "vitest";
import { canViewCompleteProfile, type DemoUser } from "@/lib/demo-store";
import { MATCH_PROFILES, getPlanAccess, getVisibleProfileIds } from "@/lib/ratna-data";

function sampleUser(overrides: Partial<DemoUser> = {}): DemoUser {
  return {
    id: "demo-member",
    profileId: "RTN-00001",
    fullName: "Demo Member",
    age: 28,
    gender: "Female",
    dateOfBirth: "1998-01-01",
    religion: "Hindu",
    community: "Demo",
    subCaste: "",
    maritalStatus: "Never married",
    height: "5' 4\"",
    city: "Chennai",
    state: "Tamil Nadu",
    country: "India",
    education: "Demo degree",
    occupation: "Demo occupation",
    company: "",
    income: "",
    mobile: "",
    whatsapp: "",
    email: "member@example.demo",
    creator: "Self",
    passwordSalt: "",
    passwordHash: "",
    cvName: null,
    cvStatus: "Not Uploaded",
    biodataStatus: "Pending",
    completion: 40,
    details: {},
    membershipPlanId: null,
    membershipActivatedAt: null,
    viewedProfileIds: [],
    shortlistedIds: [],
    interestsSent: [],
    messages: [],
    createdAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("demo profile viewing limits", () => {
  it("shows only the first two complete profiles on the free plan", () => {
    const user = sampleUser();
    expect(canViewCompleteProfile(user, MATCH_PROFILES[0]!.id)).toBe(true);
    expect(canViewCompleteProfile(user, MATCH_PROFILES[1]!.id)).toBe(true);
    expect(canViewCompleteProfile(user, MATCH_PROFILES[2]!.id)).toBe(false);
  });

  it("unlocks more profiles according to the paid plan", () => {
    const gold = sampleUser({ membershipPlanId: "gold" });
    expect(getPlanAccess("gold").visibleProfiles).toBe(4);
    expect(canViewCompleteProfile(gold, MATCH_PROFILES[3]!.id)).toBe(true);
    expect(canViewCompleteProfile(gold, MATCH_PROFILES[4]!.id)).toBe(false);

    const platinum = sampleUser({ membershipPlanId: "platinum-plus" });
    expect(getVisibleProfileIds("platinum-plus")).toHaveLength(MATCH_PROFILES.length);
    expect(canViewCompleteProfile(platinum, MATCH_PROFILES[11]!.id)).toBe(true);
  });

  it("unlocks contacts and messages only on paid plans", () => {
    expect(getPlanAccess(null)).toMatchObject({ isPaid: false, visibleProfiles: 2, canMessage: false });
    expect(getPlanAccess("diamond")).toMatchObject({ isPaid: true, visibleProfiles: 8, canMessage: true });
  });
});

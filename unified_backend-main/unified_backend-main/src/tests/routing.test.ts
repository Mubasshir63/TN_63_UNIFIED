import { departmentFor, scopeWhere, canChangeStatus, isOfficial } from "../utils/routing";
import { lockedFor, recordFailure, recordSuccess, maskAadhaar, safeUser } from "../utils/security";

describe("department routing", () => {
  it.each([
    ["Complaint - Public Works", "OTHER", "public-works"],
    ["Pothole", "POTHOLE", "public-works"],
    ["Complaint - Sanitation", "OTHER", "sanitation"],
    ["Complaint - Water Supply", "OTHER", "water"],
    ["Complaint - Electricity", "OTHER", "electricity"],
    ["Something else", "OTHER", "general"],
  ])("%s -> %s", (cat, type, dept) => {
    expect(departmentFor(cat, type)).toBe(dept);
  });
});

describe("who may act", () => {
  it("minister can track but not change", () => {
    expect(isOfficial("MINISTER")).toBe(true);
    expect(canChangeStatus("MINISTER")).toBe(false);
  });
  it("mla, officer and admin can change; citizen cannot", () => {
    for (const r of ["MLA", "OFFICER", "ADMIN", "OWNER"]) expect(canChangeStatus(r)).toBe(true);
    expect(canChangeStatus("USER")).toBe(false);
    expect(isOfficial("USER")).toBe(false);
  });
});

describe("desk filters", () => {
  it("admin sees everything", () => expect(scopeWhere({ role: "ADMIN" })).toEqual({}));
  it("minister is scoped to the department", () =>
    expect(scopeWhere({ role: "MINISTER", department: "water" })).toEqual({ department: "water" }));
  it("minister without department sees nothing", () => expect(scopeWhere({ role: "MINISTER" })).toEqual({ id: -1 }));
  it("mla is scoped to the constituency, with district fallback", () => {
    const w: any = scopeWhere({ role: "MLA", constituency: "Mylapore", district: "Chennai" });
    expect(w.OR).toHaveLength(2);
    expect(w.OR[0].constituency.equals).toBe("Mylapore");
  });
  it("village officer needs department and village", () => {
    const w: any = scopeWhere({ role: "OFFICER", department: "public-works", govLevel: "VILLAGE", village: "Adyar" });
    expect(w.department).toBe("public-works");
    expect(w.village.equals).toBe("Adyar");
    expect(scopeWhere({ role: "OFFICER", govLevel: "VILLAGE", village: "Adyar" })).toEqual({ id: -1 });
  });
  it("district officer is scoped to the district", () => {
    const w: any = scopeWhere({ role: "OFFICER", department: "water", govLevel: "DISTRICT", district: "Chennai" });
    expect(w.district.equals).toBe("Chennai");
  });
  it("a citizen role matches nothing", () => expect(scopeWhere({ role: "USER" })).toEqual({ id: -1 }));
});

describe("sign-in protection", () => {
  it("locks after 5 wrong attempts and clears on success", () => {
    const id = "lock-test@x.in";
    for (let i = 0; i < 4; i++) recordFailure(id);
    expect(lockedFor(id)).toBe(0);
    recordFailure(id);
    expect(lockedFor(id)).toBeGreaterThan(0);
    recordSuccess(id);
    expect(lockedFor(id)).toBe(0);
  });
});

describe("personal data", () => {
  it("masks Aadhaar to the last 4 digits", () => expect(maskAadhaar("123456789012")).toBe("XXXXXXXX9012"));
  it("never returns the password or the full Aadhaar", () => {
    const u: any = safeUser({ id: 1, password: "hash", aadhar_number: "123456789012" });
    expect(u.password).toBeUndefined();
    expect(u.aadhar_number).toBe("XXXXXXXX9012");
  });
});

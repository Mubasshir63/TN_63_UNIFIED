/**
 * Complaint routing. A complaint is not "sent" to people: every official whose desk covers it simply sees it.
 *
 *   Minister  -> every complaint of their department, state wide (tracks only, cannot act)
 *   MLA       -> every complaint from their constituency (falls back to the district when none is given)
 *   Officer   -> complaints of their department inside their area (village, taluk or district)
 *   Admin     -> everything
 *
 * All of them read the same complaint and the same timeline, so when the VAO updates it, everyone sees it.
 */

export type Dept =
  | "public-works" | "sanitation" | "electricity" | "water" | "transport"
  | "safety" | "health" | "education" | "housing" | "general";

const CATEGORY_RULES: Array<[RegExp, Dept]> = [
  [/public.?works|pothole|road|bridge|highway|footpath/i, "public-works"],
  [/garbage|waste|dump|sanit|drain|sewage|clean/i, "sanitation"],
  [/street.?light|electric|power|tneb|tangedco|transformer/i, "electricity"],
  [/water|leak|pipe|tap/i, "water"],
  [/bus|metro|transport|rto|licen[cs]e|vehicle/i, "transport"],
  [/hospital|health|doctor|medical|ambulance/i, "health"],
  [/school|college|teacher|education/i, "education"],
  [/housing|house|slum|tenement/i, "housing"],
  [/parking|traffic|signal|noise|police|crime|safety/i, "safety"],
];

const TYPE_TO_DEPT: Record<string, Dept> = {
  POTHOLE: "public-works",
  GARBAGE_DUMP: "sanitation",
  STREETLIGHT_OUTAGE: "electricity",
  WATER_LEAKAGE: "water",
  ILLEGAL_PARKING: "safety",
  TRAFFIC_SIGNAL_ISSUE: "safety",
  TRANSPORT_ISSUE: "transport",
  NOISE_POLLUTION: "safety",
  OTHER: "general",
};

export const DEPARTMENTS: Dept[] = [
  "public-works", "sanitation", "electricity", "water", "transport", "safety", "health", "education", "housing", "general",
];

/** Which department owns a complaint. The text the citizen picked wins; the issue type is the fallback. */
export function departmentFor(category: unknown, type: string): Dept {
  const text = String(category ?? "");
  for (const [re, dept] of CATEGORY_RULES) if (re.test(text)) return dept;
  return TYPE_TO_DEPT[type] ?? "general";
}

export const GOV_ROLES = ["MINISTER", "MLA", "OFFICER"] as const;
export const isGovRole = (role?: string) => role === "MINISTER" || role === "MLA" || role === "OFFICER";
export const isStateAdmin = (role?: string) => role === "ADMIN" || role === "OWNER";
/** Roles that may see complaints that are not their own. */
export const isOfficial = (role?: string) => isStateAdmin(role) || isGovRole(role);
/** Roles that may change a complaint's status. A minister can only track and leave a remark. */
export const canChangeStatus = (role?: string) => isStateAdmin(role) || role === "MLA" || role === "OFFICER";

export type Desk = {
  role: string;
  department?: string | null;
  govLevel?: string | null;
  district?: string | null;
  taluk?: string | null;
  village?: string | null;
  constituency?: string | null;
};

const eq = (v: string) => ({ equals: v.trim(), mode: "insensitive" as const });

/** Prisma filter: complaints that belong on this official's desk. `{ id: -1 }` matches nothing. */
export function scopeWhere(d: Desk): Record<string, unknown> {
  if (isStateAdmin(d.role)) return {};
  const none = { id: -1 };

  if (d.role === "MINISTER") {
    return d.department ? { department: d.department } : none;
  }

  if (d.role === "MLA") {
    const or: unknown[] = [];
    if (d.constituency) or.push({ constituency: eq(d.constituency) });
    if (d.district) or.push({ AND: [{ constituency: null }, { district: eq(d.district) }] });
    return or.length ? { OR: or } : none;
  }

  if (d.role === "OFFICER") {
    if (!d.department) return none;
    const dept = { department: d.department };
    const level = d.govLevel || "DISTRICT";
    if (level === "STATE") return dept;
    if (level === "VILLAGE" && d.village) return { ...dept, village: eq(d.village) };
    if (level === "TALUK" && d.taluk) {
      return { ...dept, OR: [{ taluk: eq(d.taluk) }, ...(d.district ? [{ AND: [{ taluk: null }, { district: eq(d.district) }] }] : [])] };
    }
    if (d.district) return { ...dept, district: eq(d.district) };
    return none;
  }

  return none;
}

/** The fields the app shows about a government account. */
export const publicDesk = (u: any) => ({
  designation: u.designation ?? null,
  department: u.department ?? null,
  govLevel: u.govLevel ?? null,
  taluk: u.taluk ?? null,
  village: u.village ?? null,
  constituency: u.constituency ?? null,
});

/** What the frontend calls this account: citizens are "citizen", every government account is "official". */
export const clientRole = (role?: string) => (isOfficial(role) ? "official" : "citizen");

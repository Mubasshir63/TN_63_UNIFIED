import { Response } from "express";
import { prisma } from "../lib/prisma";
import { getPaginatedResponse } from "../utils/pagination";
import { AuthRequest } from "../types/auth";
import { departmentFor, scopeWhere, isOfficial, canChangeStatus, isStateAdmin } from "../utils/routing";

const ISSUE_TYPES = [
  "POTHOLE",
  "GARBAGE_DUMP",
  "STREETLIGHT_OUTAGE",
  "WATER_LEAKAGE",
  "ILLEGAL_PARKING",
  "TRAFFIC_SIGNAL_ISSUE",
  "TRANSPORT_ISSUE",
  "NOISE_POLLUTION",
  "OTHER",
] as const;
const STATUSES = ["SUBMITTED", "UNDER_REVIEW", "IN_PROGRESS", "RESOLVED", "REJECTED"] as const;
const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;

type IssueTypeValue = (typeof ISSUE_TYPES)[number];
type StatusValue = (typeof STATUSES)[number];
type PriorityValue = (typeof PRIORITIES)[number];

/** Any government account may read complaints (getIssueById narrows it by desk below). */
const isAdmin = (req: AuthRequest) => isOfficial(req.user?.role);

const deskOf = async (req: AuthRequest) => {
  const u = await prisma.user.findUnique({ where: { id: req.user!.id } });
  return u ? { role: u.role as string, department: u.department, govLevel: u.govLevel as string | null, district: u.district, taluk: u.taluk, village: u.village, constituency: u.constituency, name: u.full_name, designation: u.designation } : null;
};

/** Does this complaint sit on the official's desk? */
const onDesk = async (req: AuthRequest, issueId: number) => {
  const desk = await deskOf(req);
  if (!desk) return { desk: null, ok: false };
  if (isStateAdmin(desk.role)) return { desk, ok: true };
  const hit = await prisma.issueReport.count({ where: { AND: [{ id: issueId }, scopeWhere(desk) as any] } });
  return { desk, ok: hit > 0 };
};

/** Guess a database IssueType from the free-text category chosen in the app. */
const toIssueType = (value: unknown): IssueTypeValue => {
  const raw = String(value ?? "").toUpperCase().replace(/[^A-Z]+/g, "_");
  if ((ISSUE_TYPES as readonly string[]).includes(raw)) return raw as IssueTypeValue;
  const text = String(value ?? "").toLowerCase();
  if (/pothole|road/.test(text)) return "POTHOLE";
  if (/garbage|waste|dump|sanit/.test(text)) return "GARBAGE_DUMP";
  if (/street.?light|light/.test(text)) return "STREETLIGHT_OUTAGE";
  if (/water|leak|drain|sewage/.test(text)) return "WATER_LEAKAGE";
  if (/parking/.test(text)) return "ILLEGAL_PARKING";
  if (/signal|traffic/.test(text)) return "TRAFFIC_SIGNAL_ISSUE";
  if (/transport|bus|metro/.test(text)) return "TRANSPORT_ISSUE";
  if (/noise/.test(text)) return "NOISE_POLLUTION";
  return "OTHER";
};

const toPriority = (value: unknown): PriorityValue => {
  const raw = String(value ?? "").toUpperCase();
  return (PRIORITIES as readonly string[]).includes(raw) ? (raw as PriorityValue) : "MEDIUM";
};

const num = (value: unknown): number | null => {
  const n = Number(value);
  return value !== undefined && value !== null && value !== "" && Number.isFinite(n) ? n : null;
};

const withRelations = {
  updates: { orderBy: { createdAt: "asc" as const } },
  user: { select: { id: true, full_name: true, mobile_number: true, district: true } },
};

export const createIssue = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    const { title, category, description, location, type, priority, latitude, longitude } = req.body;
    if (!description || !String(description).trim()) {
      return res.status(400).json({ error: "Description is required" });
    }

    const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
    const photo = files?.photo?.[0]?.path || req.body.photo || null;
    const video = files?.video?.[0]?.path || req.body.video || null;

    const citizen = await prisma.user.findUnique({ where: { id: req.user.id }, select: { district: true } });
    const issueType = toIssueType(type || category);
    const clean = (v: unknown) => (v && String(v).trim() ? String(v).trim().slice(0, 100) : null);

    const issue = await prisma.issueReport.create({
      data: {
        department: departmentFor(category || title, issueType),
        district: clean(req.body.district) || citizen?.district || null,
        taluk: clean(req.body.taluk),
        village: clean(req.body.village),
        constituency: clean(req.body.constituency),
        title: String(title || category || "Complaint").slice(0, 200),
        category: String(category || "Other").slice(0, 100),
        description: String(description),
        location: String(location || "Not specified"),
        type: issueType,
        priority: toPriority(priority),
        latitude: num(latitude),
        longitude: num(longitude),
        photo,
        video,
        user: { connect: { id: req.user.id } },
        updates: {
          create: {
            message: "Complaint received. It is now with the minister, MLA and officers responsible for it.",
            by: "System",
            status: "SUBMITTED",
          },
        },
      },
      include: withRelations,
    });

    res.status(201).json(issue);
  } catch (_error) {
    res.status(500).json({ error: "Failed to create issue" });
  }
};

/** Officials: the complaints on their own desk (minister: department, MLA: constituency, officer: department + area). Admin sees all. */
export const getIssues = async (req: AuthRequest, res: Response) => {
  try {
    const { page, limit, skip, take } = req.pagination;
    const status = String(req.query.status || "").toUpperCase();
    const desk = await deskOf(req);
    if (!desk) return res.status(401).json({ error: "Unauthorized" });
    const where: any = { AND: [scopeWhere(desk), (STATUSES as readonly string[]).includes(status) ? { status: status as StatusValue } : {}] };

    const [issues, total] = await Promise.all([
      prisma.issueReport.findMany({
        where,
        include: withRelations,
        orderBy: { createdAt: "desc" },
        skip,
        take,
      }),
      prisma.issueReport.count({ where }),
    ]);

    res.json(getPaginatedResponse(issues, total, page, limit));
  } catch (_error) {
    res.status(500).json({ error: "Failed to fetch issues" });
  }
};

/** Citizens: only my own complaints. */
export const getMyIssues = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    const { page, limit, skip, take } = req.pagination;

    const [issues, total] = await Promise.all([
      prisma.issueReport.findMany({
        where: { userId: req.user.id },
        include: withRelations,
        orderBy: { createdAt: "desc" },
        skip,
        take,
      }),
      prisma.issueReport.count({ where: { userId: req.user.id } }),
    ]);

    res.json(getPaginatedResponse(issues, total, page, limit));
  } catch (_error) {
    res.status(500).json({ error: "Failed to fetch your issues" });
  }
};

export const getIssueById = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid id" });

    const issue = await prisma.issueReport.findUnique({ where: { id }, include: withRelations });
    if (!issue) return res.status(404).json({ error: "Issue not found" });
    if (issue.userId !== req.user?.id) {
      if (!isAdmin(req)) return res.status(403).json({ error: "Access denied" });
      if (!(await onDesk(req, id)).ok) return res.status(403).json({ error: "This complaint is not on your desk" });
    }
    res.json(issue);
  } catch (_error) {
    res.status(500).json({ error: "Failed to fetch issue" });
  }
};

/**
 * MLA, officers and the state admin: change status / priority and leave a note the citizen can see.
 * A minister can only track, so they get 403 here and use /remark instead.
 * The update lands on the one shared timeline, so the citizen, minister, MLA and officers all see it.
 */
export const updateIssueStatus = async (req: AuthRequest, res: Response) => {
  try {
    if (!canChangeStatus(req.user?.role)) {
      return res.status(403).json({ error: "Ministers can track and add remarks, but only the MLA or the responsible officer can change a complaint." });
    }
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid id" });

    const { status, priority, message } = req.body;
    const nextStatus = String(status || "").toUpperCase();
    if (status && !(STATUSES as readonly string[]).includes(nextStatus)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const existing = await prisma.issueReport.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: "Issue not found" });
    const { desk, ok } = await onDesk(req, id);
    if (!ok || !desk) return res.status(403).json({ error: "This complaint is not on your desk" });

    const who = `${desk.name}${desk.designation ? ` (${desk.designation})` : ""}`;
    const issue = await prisma.issueReport.update({
      where: { id },
      data: {
        ...(status ? { status: nextStatus as StatusValue } : {}),
        ...(priority ? { priority: toPriority(priority) } : {}),
        updates: {
          create: {
            message: String(message || (status ? `Status changed to ${nextStatus}` : "Complaint updated")),
            by: who,
            ...(status ? { status: nextStatus as StatusValue } : {}),
          },
        },
      },
      include: withRelations,
    });

    res.json(issue);
  } catch (_error) {
    res.status(500).json({ error: "Failed to update issue" });
  }
};

/** Any official on the desk (including the minister) adds a remark to the shared timeline. Status is untouched. */
export const addRemark = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid id" });
    const message = String(req.body?.message || "").trim();
    if (!message) return res.status(400).json({ error: "Remark is required" });
    const { desk, ok } = await onDesk(req, id);
    if (!ok || !desk) return res.status(403).json({ error: "This complaint is not on your desk" });
    const who = `${desk.name}${desk.designation ? ` (${desk.designation})` : ""}`;
    const issue = await prisma.issueReport.update({
      where: { id },
      data: { updates: { create: { message: message.slice(0, 1000), by: who } } },
      include: withRelations,
    });
    res.json(issue);
  } catch (_e) {
    res.status(500).json({ error: "Failed to add remark" });
  }
};

export const updateIssue = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid id" });
    const { description, location } = req.body;

    const existing = await prisma.issueReport.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: "Issue not found" });
    if (existing.userId !== req.user?.id && !isStateAdmin(req.user?.role)) {
      return res.status(403).json({ error: "Access denied" });
    }

    const issue = await prisma.issueReport.update({
      where: { id },
      data: { description, location },
      include: withRelations,
    });
    res.json(issue);
  } catch (_error) {
    res.status(500).json({ error: "Failed to update issue" });
  }
};

export const deleteIssue = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid id" });
    await prisma.issueReport.delete({ where: { id } });
    res.json({ message: "Issue deleted successfully" });
  } catch (_error) {
    res.status(500).json({ error: "Failed to delete issue" });
  }
};

// READ BY USER (PAGINATED) - officials, or the user themselves
export const getIssuesByUserId = async (req: AuthRequest, res: Response) => {
  try {
    const userId = Number(req.params.userId);
    const { page, limit, skip, take } = req.pagination;
    if (isNaN(userId)) return res.status(400).json({ error: "Invalid userId" });
    if (!isAdmin(req) && userId !== req.user?.id) {
      return res.status(403).json({ error: "Access denied" });
    }

    const [issues, total] = await Promise.all([
      prisma.issueReport.findMany({
        where: { userId },
        include: withRelations,
        orderBy: { createdAt: "desc" },
        skip,
        take,
      }),
      prisma.issueReport.count({ where: { userId } }),
    ]);

    res.json(getPaginatedResponse(issues, total, page, limit));
  } catch (_error) {
    res.status(500).json({ error: "Failed to fetch issues by user" });
  }
};

const boardShape = (i: any, me: number) => ({
  id: i.id,
  title: i.title,
  category: i.category,
  description: i.description,
  location: i.location,
  status: i.status,
  photo: i.photo,
  latitude: i.latitude,
  longitude: i.longitude,
  district: i.user?.district || null,
  createdAt: i.createdAt,
  upvotes: i._count?.upvotes ?? 0,
  upvoted: (i.upvotes || []).length > 0,
  mine: i.userId === me,
});

/** Neighbourhood board: open problems reported by anyone, with support counts. No reporter details. */
export const getBoard = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    const me = req.user.id;
    const district = typeof req.query.district === "string" ? req.query.district : undefined;
    const issues = await prisma.issueReport.findMany({
      where: { status: { not: "REJECTED" }, ...(district ? { user: { district } } : {}) },
      include: {
        user: { select: { district: true } },
        _count: { select: { upvotes: true } },
        upvotes: { where: { userId: me }, select: { id: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    res.json({ data: issues.map((i: any) => boardShape(i, me)) });
  } catch (_e) {
    res.status(500).json({ error: "Failed to load the board" });
  }
};

/** Toggle my "me too" on a complaint. */
export const toggleUpvote = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    const issueId = Number(req.params.id);
    if (!Number.isInteger(issueId)) return res.status(400).json({ error: "Invalid id" });
    const issue = await prisma.issueReport.findUnique({ where: { id: issueId } });
    if (!issue) return res.status(404).json({ error: "Issue not found" });
    const key = { issueId_userId: { issueId, userId: req.user.id } };
    const existing = await prisma.issueUpvote.findUnique({ where: key });
    if (existing) await prisma.issueUpvote.delete({ where: key });
    else await prisma.issueUpvote.create({ data: { issueId, userId: req.user.id } });
    const upvotes = await prisma.issueUpvote.count({ where: { issueId } });
    res.json({ upvoted: !existing, upvotes });
  } catch (_e) {
    res.status(500).json({ error: "Failed to update support" });
  }
};

import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { getPaginatedResponse } from "../utils/pagination";

export const createIssue = async (req: Request, res: Response) => {
  try {
    const { description, location, type, userId } = req.body;

    const files = req.files as {
      [fieldname: string]: Express.Multer.File[];
    } | undefined;

    const photo = files?.photo?.[0]?.path || null;
    const video = files?.video?.[0]?.path || null;

    const issue = await prisma.issueReport.create({
      data: {
        description,
        location,
        type,
        photo,
        video,
        user: {
          connect: { id: Number(userId) },
        },
      },
    });

    res.status(201).json(issue);
  } catch (_error) {
    res.status(500).json({ error: "Failed to create issue" });
  }
};



export const getIssues = async (req: Request, res: Response) => {
  try {
    const { page, limit, skip, take } = req.pagination;

    const [issues, total] = await Promise.all([
      prisma.issueReport.findMany({
        orderBy: { createdAt: "desc" },
        skip,
        take,
      }),
      prisma.issueReport.count(),
    ]);

    res.json(getPaginatedResponse(issues, total, page, limit));
  } catch (_error) {
    res.status(500).json({ error: "Failed to fetch issues" });
  }
};

export const getIssueById = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    const issue = await prisma.issueReport.findUnique({
      where: { id },
    });

    if (!issue) {
      return res.status(404).json({ error: "Issue not found" });
    }

    res.json(issue);
  } catch (_error) {
    res.status(500).json({ error: "Failed to fetch issue" });
  }
};

export const updateIssue = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const { description, location, type, photo, video } = req.body;

    const issue = await prisma.issueReport.update({
      where: { id },
      data: {
        description,
        location,
        type,
        photo,
        video,
      },
    });

    res.json(issue);
  } catch (_error) {
    res.status(500).json({ error: "Failed to update issue" });
  }
};

export const deleteIssue = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    await prisma.issueReport.delete({
      where: { id },
    });

    res.json({ message: "Issue deleted successfully" });
  } catch (_error) {
    res.status(500).json({ error: "Failed to delete issue" });
  }
};

// READ BY USER (PAGINATED)
export const getIssuesByUserId = async (req: Request, res: Response) => {
  try {
    const userId = Number(req.params.userId);
    const { page, limit, skip, take } = req.pagination;

    if (isNaN(userId)) {
      return res.status(400).json({ error: "Invalid userId" });
    }

    const [issues, total] = await Promise.all([
      prisma.issueReport.findMany({
        where: {
          userId,
        },
        include: {
          user: {
            select: {
              id: true,
              full_name: true,
              mobile_number: true,
              district: true,
              role: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        skip,
        take,
      }),
      prisma.issueReport.count({
        where: { userId },
      }),
    ]);

    res.json(getPaginatedResponse(issues, total, page, limit));
  } catch (_error) {
    res.status(500).json({ error: "Failed to fetch issues by user" });
  }
};

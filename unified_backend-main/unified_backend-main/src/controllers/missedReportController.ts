
import { prisma } from "../lib/prisma";

// CREATE missed report
export const reportMissedCollection = async (req: any, res: any) => {
  const { wasteTrackerId, userId, reason } = req.body;

  const report = await prisma.wasteMissedReport.create({
    data: {
      wasteTrackerId,
      userId,
      reason,
    },
  });

  // auto-update tracker status
  await prisma.wasteTracker.update({
    where: { id: wasteTrackerId },
    data: { status: "missed" },
  });

  res.status(201).json(report);
};

// GET missed reports by user
export const getMissedReportsByUser = async (req: any, res: any) => {
  const userId = Number(req.params.userId);

  const reports = await prisma.wasteMissedReport.findMany({
    where: { userId },
    include: {
      wasteTracker: true,
    },
  });

  res.json(reports);
};

// GET ALL Missed Reports
export const getAllMissedReports = async (_req: any, res: any) => {
  const reports = await prisma.wasteMissedReport.findMany({
    include: {
      user: {
        select: {
          id: true,
          full_name: true,
        },
      },
      wasteTracker: true,
    },
    orderBy: {
      reportedAt: "desc",
    },
  });

  res.json(reports);
};

// GET Missed Report by ID
export const getMissedReportById = async (req: any, res: any) => {
  const { id } = req.params;

  const report = await prisma.wasteMissedReport.findUnique({
    where: { id },
    include: {
      user: true,
      wasteTracker: true,
    },
  });

  if (!report) {
    return res.status(404).json({ message: "Missed report not found" });
  }

  res.json(report);
};

// UPDATE Missed Report
export const updateMissedReport = async (req: any, res: any) => {
  const { id } = req.params;
  const { reason } = req.body;

  const updated = await prisma.wasteMissedReport.update({
    where: { id },
    data: { reason },
  });

  res.json(updated);
};

// DELETE Missed Report
export const deleteMissedReport = async (req: any, res: any) => {
  const { id } = req.params;

  await prisma.wasteMissedReport.delete({
    where: { id },
  });

  res.json({ message: "Missed report deleted" });
};


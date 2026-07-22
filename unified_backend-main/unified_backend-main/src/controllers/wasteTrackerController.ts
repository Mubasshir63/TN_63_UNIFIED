
import { prisma } from "../lib/prisma";

// CREATE
export const createWasteTracker = async (req: any, res: any) => {
  const { userId, nextCollectionDay, startTime, endTime } = req.body;

  const tracker = await prisma.wasteTracker.create({
    data: {
      userId,
      nextCollectionDay,
      startTime,
      endTime,
    },
  });

  res.status(201).json(tracker);
};

// READ (by user)
export const getWasteTrackerByUserId = async (req: any, res: any) => {
  const userId = Number(req.params.userId);

  const trackers = await prisma.wasteTracker.findMany({
    where: { userId },
    include: {
      missedReports: true,
    },
  });

  res.json(trackers);
};

// READ (single)
export const getWasteTrackerById = async (req: any, res: any) => {
  const { id } = req.params;

  const tracker = await prisma.wasteTracker.findUnique({
    where: { id },
    include: { missedReports: true },
  });

  if (!tracker) {
    return res.status(404).json({ message: "WasteTracker not found" });
  }

  res.json(tracker);
};

// UPDATE
export const updateWasteTrackerStatus = async (req: any, res: any) => {
  const { id } = req.params;
  const { status } = req.body;

  const updated = await prisma.wasteTracker.update({
    where: { id },
    data: { status },
  });

  res.json(updated);
};

// DELETE
export const deleteWasteTracker = async (req: any, res: any) => {
  const { id } = req.params;

  await prisma.wasteTracker.delete({
    where: { id },
  });

  res.json({ message: "WasteTracker deleted" });
};

// GET ALL WasteTrackers
export const getAllWasteTrackers = async (_req: any, res: any) => {
    const trackers = await prisma.wasteTracker.findMany({
      include: {
        user: {
          select: {
            id: true,
            full_name: true,
            mobile_number: true,
          },
        },
        missedReports: true,
      },
      orderBy: {
        lastUpdated: "desc",
      },
    });
  
    res.json(trackers);
  };
  
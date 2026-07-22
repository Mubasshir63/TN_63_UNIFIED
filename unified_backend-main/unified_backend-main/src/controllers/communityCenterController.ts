import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

/* GET all community centers */
export const getCommunityCenters = async (_req: Request, res: Response) => {
  try {
    const centers = await prisma.communityCenter.findMany({
      orderBy: { createdAt: "desc" },
    });

    res.json(centers);
  } catch (_error) {
    res.status(500).json({ message: "Failed to fetch community centers" });
  }
};

/* GET single community center */
export const getCommunityCenterById = async (req: Request, res: Response) => {
  const { id } = req.params as { id: string };

  try {
    const center = await prisma.communityCenter.findUnique({
      where: { id },
    });

    if (!center) {
      return res.status(404).json({ message: "Community center not found" });
    }

    res.json(center);
  } catch (_error) {
    res.status(500).json({ message: "Failed to fetch community center" });
  }
};

/* CREATE community center */
export const createCommunityCenter = async (req: Request, res: Response) => {
  const { name, description, capacity, pricePerDay } = req.body;

  if (!name || !capacity || !pricePerDay) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  try {
    const center = await prisma.communityCenter.create({
      data: {
        name,
        description,
        capacity,
        pricePerDay,
      },
    });

    res.status(201).json(center);
  } catch (_error) {
    res.status(500).json({ message: "Failed to create community center" });
  }
};

/* UPDATE community center */
export const updateCommunityCenter = async (req: Request, res: Response) => {
  const { id } = req.params as { id: string };
  const { name, description, capacity, pricePerDay } = req.body;

  try {
    const center = await prisma.communityCenter.update({
      where: { id },
      data: {
        name,
        description,
        capacity,
        pricePerDay,
      },
    });

    res.json(center);
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({ message: "Community center not found" });
    }

    res.status(500).json({ message: "Failed to update community center" });
  }
};

export const deleteCommunityCenter = async (req: Request, res: Response) => {
  const { id } = req.params as { id: string };

  try {
    await prisma.communityCenter.delete({
      where: { id },
    });

    res.json({ message: "Community center deleted permanently" });
  } catch (error: any) {
    if (error.code === "P2003") {
      return res.status(409).json({
        message: "Cannot delete community center. Bookings exist.",
      });
    }

    if (error.code === "P2025") {
      return res.status(404).json({
        message: "Community center not found",
      });
    }

    console.error(error);
    res.status(500).json({ message: "Failed to delete community center" });
  }
};

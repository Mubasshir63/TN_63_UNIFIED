import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
enum ParkingSlotStatus {
  AVAILABLE = "AVAILABLE",
  OCCUPIED = "OCCUPIED",
  RESERVED = "RESERVED",
  MAINTENANCE = "MAINTENANCE",
}

/**
 * Create a parking slot
 */
export const createSlot = async (req: Request, res: Response) => {
  try {
    const { lotId, slotNumber } = req.body;

    if (!lotId || !slotNumber) {
      return res.status(400).json({
        error: "lotId and slotNumber are required",
      });
    }

    const slot = await prisma.parkingSlot.create({
      data: { lotId, slotNumber },
    });

    res.status(201).json(slot);
  } catch (error: any) {
    if (error.code === "P2002") {
      return res.status(409).json({
        error: "Slot number already exists for this parking lot",
      });
    }

    res.status(500).json({
      error: "Failed to create slot",
      details: error.message,
    });
  }
};

/**
 * Get all slots
 */
export const getAllSlots = async (_: Request, res: Response) => {
  try {
    const slots = await prisma.parkingSlot.findMany({
      include: { lot: true },
    });

    res.json(slots);
  } catch (_error: any) {
    res.status(500).json({
      error: "Failed to fetch slots",
    });
  }
};

/**
 * Get slots by parking lot
 */
export const getSlotsByLot = async (req: Request, res: Response) => {
  try {
    const { lotId } = req.params;

    const slots = await prisma.parkingSlot.findMany({
      where: { lotId: lotId as string },
    });

    res.json(slots);
  } catch (_error: any) {
    res.status(500).json({
      error: "Failed to fetch slots",
    });
  }
};

/**
 * Update slot status
 */
export const updateSlotStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!Object.values(ParkingSlotStatus).includes(status)) {
      return res.status(400).json({
        error: "Invalid slot status",
      });
    }

    const slot = await prisma.parkingSlot.update({
      where: { id: id as string },
      data: { status },
    });

    res.json(slot);
  } catch (error: any) {
    res.status(500).json({
      error: "Failed to update slot status",
      details: error.message,
    });
  }
};

/**
 * Delete slot
 */
export const deleteSlot = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.parkingSlot.delete({
      where: { id: id as string },
    });

    res.json({ message: "Slot deleted successfully" });
  } catch (error: any) {
    res.status(500).json({
      error: "Failed to delete slot",
      details: error.message,
    });
  }
};

import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export const createParkingLot = async (req: Request, res: Response) => {
  try {
    const lot = await prisma.parkingLot.create({
      data: {
        ...req.body,
        availableSlots: req.body.totalSlots,
      },
    });
    res.status(201).json(lot);
  } catch (_error) {
    res.status(500).json({ error: "Failed to create parking lot" });
  }
};

export const getAllParkingLots = async (_: Request, res: Response) => {
  const lots = await prisma.parkingLot.findMany({
    where: { isActive: true },
    include: { slots: true },
  });
  res.json(lots);
};

export const getParkingLotById = async (req: Request, res: Response) => {
  const lot = await prisma.parkingLot.findUnique({
    where: { id: String(req.params.id) },
    include: { slots: true, bookings: true },
  });
  res.json(lot);
};

export const updateParkingLot = async (req: Request, res: Response) => {
  const lot = await prisma.parkingLot.update({
    where: { id: String(req.params.id) },
    data: req.body,
  });
  res.json(lot);
};

export const deleteParkingLot = async (req: Request, res: Response) => {
  const lotId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

  try {
    const lot = await prisma.parkingLot.findUnique({
      where: { id: lotId },
    });

    if (!lot) {
      return res.status(404).json({ error: "Parking lot not found" });
    }

    // 1. Delete bookings
    await prisma.parkingBooking.deleteMany({
      where: { lotId },
    });

    // 2. Delete slots
    await prisma.parkingSlot.deleteMany({
      where: { lotId },
    });

    // 3. Delete parking lot
    await prisma.parkingLot.delete({
      where: { id: lotId },
    });

    res.json({
      message: "Parking lot and all related data deleted successfully",
    });
  } catch (error: any) {
    console.error(error);
    res.status(500).json({
      error: "Delete failed",
      details: error.message,
    });
  }
};
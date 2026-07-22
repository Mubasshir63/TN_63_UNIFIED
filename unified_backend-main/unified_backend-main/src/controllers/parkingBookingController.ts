import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { ParkingBookingStatus } from "../../generated/prisma";
enum ParkingSlotStatus {
  AVAILABLE = "AVAILABLE",
  OCCUPIED = "OCCUPIED",
  RESERVED = "RESERVED",
  MAINTENANCE = "MAINTENANCE",
}

/**
 * Create booking
 */
export const createBooking = async (req: Request, res: Response) => {
  try {
    const { userId, lotId, slotId, startTime, amount } = req.body;

    if (!userId || !lotId || !slotId || !startTime || !amount) {
      return res.status(400).json({
        error: "Missing required fields",
      });
    }

    const slot = await prisma.parkingSlot.findUnique({
      where: { id: slotId },
    });

    if (!slot || slot.status !== "AVAILABLE") {
      return res.status(400).json({
        error: "Slot is not available",
      });
    }

    const booking = await prisma.parkingBooking.create({
      data: {
        userId,
        lotId,
        slotId,
        startTime: new Date(startTime),
        amount,
        status: ParkingBookingStatus.ACTIVE,
      },
    });

    await prisma.parkingSlot.update({
      where: { id: slotId },
      data: { status: ParkingSlotStatus.OCCUPIED },
    });

    res.status(201).json(booking);
  } catch (error: any) {
    res.status(500).json({
      error: "Failed to create booking",
      details: error.message,
    });
  }
};

/**
 * Get all bookings
 */
export const getAllBookings = async (_: Request, res: Response) => {
  try {
    const bookings = await prisma.parkingBooking.findMany({
      include: { slot: true, lot: true },
    });
    res.json(bookings);
  } catch (_error: any) {
    res.status(500).json({
      error: "Failed to fetch bookings",
    });
  }
};

/**
 * Get booking by ID
 */
export const getBookingById = async (req: Request, res: Response) => {
  try {
    const booking = await prisma.parkingBooking.findUnique({
      where: { id: req.params.id as string },
      include: { slot: true, lot: true },
    });

    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }

    res.json(booking);
  } catch (_error: any) {
    res.status(500).json({
      error: "Failed to fetch booking",
    });
  }
};

/**
 * Get bookings by user
 */
export const getUserBookings = async (req: Request, res: Response) => {
  try {
    const bookings = await prisma.parkingBooking.findMany({
      where: { userId: Number(req.params.userId) },
      include: { slot: true, lot: true },
    });

    res.json(bookings);
  } catch (_error: any) {
    res.status(500).json({
      error: "Failed to fetch user bookings",
    });
  }
};

/**
 * Update booking status
 */
export const updateBookingStatus = async (req: Request, res: Response) => {
  try {
    const { status } = req.body;

    if (!Object.values(ParkingBookingStatus).includes(status)) {
      return res.status(400).json({
        error: "Invalid booking status",
      });
    }

    const booking = await prisma.parkingBooking.update({
      where: { id: req.params.id as string },
      data: {
        status,
        endTime:
          status === ParkingBookingStatus.COMPLETED
            ? new Date()
            : undefined,
      },
    });

    if (
      status === ParkingBookingStatus.COMPLETED ||
      status === ParkingBookingStatus.CANCELLED
    ) {
      await prisma.parkingSlot.update({
        where: { id: booking.slotId },
        data: { status: ParkingSlotStatus.AVAILABLE },
      });
    }

    res.json(booking);
  } catch (error: any) {
    res.status(500).json({
      error: "Failed to update booking status",
      details: error.message,
    });
  }
};

/**
 * Delete booking
 */
export const deleteBooking = async (req: Request, res: Response) => {
  try {
    const booking = await prisma.parkingBooking.delete({
      where: { id: req.params.id as string },
    });

    await prisma.parkingSlot.update({
      where: { id: booking.slotId },
      data: { status: ParkingSlotStatus.AVAILABLE },
    });

    res.json({ message: "Booking deleted successfully" });
  } catch (_error: any) {
    res.status(500).json({
      error: "Failed to delete booking",
    });
  }
};

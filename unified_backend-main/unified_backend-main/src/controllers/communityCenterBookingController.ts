import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

/* CREATE booking */
export const createBooking = async (req: Request, res: Response) => {
  const { communityCenterId, startDate, endDate } = req.body;
  const userId = req.user!.id;

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return res.status(400).json({ message: "Invalid date format" });
  }

  if (start >= end) {
    return res.status(400).json({ message: "Invalid date range" });
  }

  // Check availability
  const conflict = await prisma.communityCenterBooking.findFirst({
    where: {
      communityCenterId,
      status: { not: "CANCELLED" },
      AND: [
        { startDate: { lt: end } },
        { endDate: { gt: start } },
      ],
    },
  });

  if (conflict) {
    return res
      .status(409)
      .json({ message: "Center already booked for selected dates" });
  }

  const center = await prisma.communityCenter.findUnique({
    where: { id: communityCenterId },
  });

  if (!center) {
    return res.status(404).json({ message: "Community center not found" });
  }

  const days = Math.ceil(
    (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
  );

  const totalAmount = days * center.pricePerDay;

  const booking = await prisma.communityCenterBooking.create({
    data: {
      userId,
      communityCenterId,
      startDate: start,
      endDate: end,
      totalAmount,
    },
  });

  res.status(201).json(booking);
};

 
export const getMyBookings = async (req: Request, res: Response) => {
  const userId = req.user!.id;

  const bookings = await prisma.communityCenterBooking.findMany({
    where: { userId },
    include: {
      communityCenter: true,
      payment: true,
    },
    orderBy: { createdAt: "desc" },
  });

  res.json(bookings);
};

export const getBookingById = async (req: Request, res: Response) => {
  
  const { id } = req.params as { id: string | string[] };
  const bookingId = Array.isArray(id) ? id[0] : id; // Ensure id is a string
  const userId = req.user!.id;

    const booking = await prisma.communityCenterBooking.findUnique({
      where: { id: bookingId },
      include: {
        communityCenter: true,
        payment: true,
      },
    });

  if (!booking || booking.userId !== userId) {
    return res.status(404).json({ message: "Booking not found" });
  }

  res.json(booking);
};

export const getAllBookings = async (_req: Request, res: Response) => {
  const bookings = await prisma.communityCenterBooking.findMany({
    include: {
      communityCenter: true,
      user: true,
      payment: true,
    },
    orderBy: { createdAt: "desc" },
  });

  res.json(bookings);
};

export const updateBooking = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { startDate, endDate, status } = req.body;

  try {
    const updateData: any = {};

    if (startDate) {
      const start = new Date(startDate);
      if (isNaN(start.getTime())) {
        return res.status(400).json({ message: "Invalid startDate" });
      }
      updateData.startDate = start;
    }

    if (endDate) {
      const end = new Date(endDate);
      if (isNaN(end.getTime())) {
        return res.status(400).json({ message: "Invalid endDate" });
      }
      updateData.endDate = end;
    }

    if (updateData.startDate && updateData.endDate) {
      if (updateData.startDate >= updateData.endDate) {
        return res.status(400).json({ message: "Invalid date range" });
      }
    }

    if (status) {
      updateData.status = status;
    }

    const booking = await prisma.communityCenterBooking.update({
      where: { id: Array.isArray(id) ? id[0] : id },
      data: updateData,
    });

    res.json(booking);
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({ message: "Booking not found" });
    }

    console.error(error);
    res.status(500).json({ message: "Failed to update booking" });
  }
};


export const deleteBooking = async (req: Request, res: Response) => {
  const { id } = req.params as { id: string };

  try {
    await prisma.communityCenterBooking.delete({
      where: { id },
    });

    res.json({ message: "Booking deleted successfully" });
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.status(500).json({ message: "Failed to delete booking" });
  }
};

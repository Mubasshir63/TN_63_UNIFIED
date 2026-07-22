import { Request, Response } from "express";
import crypto from "crypto";
import { prisma } from "../lib/prisma";
import { razorpay } from "../lib/razorpay";

/* =====================================================
   CREATE RAZORPAY ORDER
   ===================================================== */
export const createOrder = async (req: Request, res: Response) => {
  try {
    const { bookingId } = req.body;
    const userId = req.user!.id;

    if (!bookingId) {
      return res.status(400).json({ message: "bookingId is required" });
    }

    const booking = await prisma.communityCenterBooking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.userId !== userId) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    if (booking.status !== "PENDING") {
      return res.status(400).json({ message: "Booking already processed" });
    }

    // prevent duplicate payment records
    const existingPayment = await prisma.communityCenterPayment.findFirst({
      where: { bookingId },
    });

    if (existingPayment) {
      return res.status(409).json({ message: "Payment already initiated" });
    }

    const order = await razorpay.orders.create({
      amount: booking.totalAmount * 100, // paise
      currency: "INR",
      receipt: `bk_${booking.id.slice(0, 30)}`, // <= 40 chars
    });

    await prisma.communityCenterPayment.create({
      data: {
        bookingId: booking.id,
        userId,
        amount: Number(order.amount),
        currency: order.currency,
        razorpayOrderId: order.id,
        status: "CREATED",
      },
    });

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error("CREATE ORDER ERROR:", error);
    res.status(500).json({ message: "Failed to create order" });
  }
};

/* =====================================================
   VERIFY PAYMENT (FRONTEND-BASED FLOW)
   ===================================================== */
export const verifyPayment = async (req: Request, res: Response) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({ message: "Missing payment fields" });
    }

    const body = `${razorpay_order_id}|${razorpay_payment_id}`;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ message: "Invalid payment signature" });
    }

    const payment = await prisma.communityCenterPayment.findUnique({
      where: { razorpayOrderId: razorpay_order_id },
    });

    if (!payment) {
      return res.status(404).json({ message: "Payment record not found" });
    }

    if (payment.status === "PAID") {
      return res.json({ message: "Payment already verified" });
    }

    await prisma.$transaction([
      prisma.communityCenterPayment.update({
        where: { id: payment.id },
        data: {
          razorpayPaymentId: razorpay_payment_id,
          razorpaySignature: razorpay_signature,
          status: "PAID",
        },
      }),
      prisma.communityCenterBooking.update({
        where: { id: payment.bookingId },
        data: { status: "CONFIRMED" },
      }),
    ]);

    res.json({ message: "Payment verified and booking confirmed" });
  } catch (error) {
    console.error("VERIFY PAYMENT ERROR:", error);
    res.status(500).json({ message: "Payment verification failed" });
  }
};

/* =====================================================
   DEV-ONLY PAYMENT CONFIRM (BACKEND ONLY)
   ⚠️ USE ONLY IN DEVELOPMENT
   ===================================================== */
export const devConfirmPayment = async (req: Request, res: Response) => {
  if (process.env.NODE_ENV !== "development") {
    return res.status(403).json({ message: "Not allowed" });
  }

  const { bookingId } = req.body;

  const payment = await prisma.communityCenterPayment.findFirst({
    where: { bookingId },
  });

  if (!payment) {
    return res.status(404).json({ message: "Payment not found" });
  }

  await prisma.$transaction([
    prisma.communityCenterPayment.update({
      where: { id: payment.id },
      data: {
        status: "PAID",
        razorpayPaymentId: "DEV_PAYMENT",
      },
    }),
    prisma.communityCenterBooking.update({
      where: { id: bookingId },
      data: { status: "CONFIRMED" },
    }),
  ]);

  res.json({ message: "DEV payment confirmed" });
};

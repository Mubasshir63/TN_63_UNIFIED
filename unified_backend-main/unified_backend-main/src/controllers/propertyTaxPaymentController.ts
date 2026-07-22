import { Request, Response } from "express";
import crypto from "crypto";
import { prisma } from "../lib/prisma";
import { razorpay } from "../lib/razorpay";

/* ================= CREATE ORDER ================= */
export const createOrder = async (req: Request, res: Response) => {
  try {
    const { billId } = req.body;

    const bill = await prisma.propertyTaxBill.findUnique({
      where: { id: billId }
    });

    if (!bill) {
      return res.status(404).json({ message: "Bill not found" });
    }

    if (bill.status === "PAID") {
      return res.status(400).json({ message: "Bill already paid" });
    }

    const order = await razorpay.orders.create({
      amount: bill.amount * 100, // paise
      currency: "INR",
      receipt: `bill_${billId}`
    });

    const payment = await prisma.propertyTaxPayment.create({
      data: {
        billId,
        amount: Number(order.amount),
        razorpayOrderId: order.id
      }
    });

    res.status(201).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      paymentId: payment.id
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to create Razorpay order", error });
  }
};


/* ================= VERIFY PAYMENT ================= */
export const verifyPayment = async (req: Request, res: Response) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    } = req.body;

    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (generatedSignature !== razorpay_signature) {
      return res.status(400).json({ message: "Invalid payment signature" });
    }

    const payment = await prisma.propertyTaxPayment.update({
      where: { razorpayOrderId: razorpay_order_id },
      data: {
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        status: "PAID",
        paidAt: new Date()
      }
    });

    await prisma.propertyTaxBill.update({
      where: { id: payment.billId },
      data: { status: "PAID" }
    });

    res.json({ message: "Payment verified successfully" });
  } catch (error) {
    res.status(500).json({ message: "Payment verification failed", error });
  }
};

/* ================= DEV CONFIRM ================= */
export const devConfirmPayment = async (req: Request, res: Response) => {
  try {
    const { billId } = req.body;

    const payment = await prisma.propertyTaxPayment.findFirst({
      where: { billId }
    });

    if (!payment) {
      return res.status(404).json({ message: "Payment not found" });
    }

    await prisma.propertyTaxPayment.update({
      where: { id: payment.id },
      data: {
        status: "PAID",
        paidAt: new Date(),
        razorpayPaymentId: "DEV_PAYMENT",
        razorpaySignature: "DEV_SIGNATURE"
      }
    });

    await prisma.propertyTaxBill.update({
      where: { id: billId },
      data: { status: "PAID" }
    });

    res.json({ message: "Payment marked as PAID (DEV MODE)" });
  } catch (error) {
    res.status(500).json({ message: "Dev confirm failed", error });
  }
};


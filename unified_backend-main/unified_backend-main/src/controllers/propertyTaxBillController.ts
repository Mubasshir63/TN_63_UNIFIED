import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

/* ================= CREATE BILL ================= */
export const createBill = async (req: Request, res: Response) => {
  try {
    const { propertyId, financialYear, amount } = req.body;

    const bill = await prisma.propertyTaxBill.create({
      data: {
        propertyId,
        financialYear,
        amount
      }
    });

    res.status(201).json(bill);
  } catch (error) {
    res.status(400).json({ message: "Failed to create bill", error });
  }
};

/* ================= GET ALL BILLS ================= */
export const getAllBills = async (_req: Request, res: Response) => {
  try {
    const bills = await prisma.propertyTaxBill.findMany({
      include: {
        property: true,
        payments: true
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    res.status(200).json({
      count: bills.length,
      data: bills
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch bills", error });
  }
};

/* ================= GET BILL BY ID ================= */
export const getBillById = async (req: Request, res: Response) => {
  try {
    const billId = Number(req.params.id);

    if (isNaN(billId)) {
      return res.status(400).json({ message: "Invalid bill id" });
    }

    const bill = await prisma.propertyTaxBill.findUnique({
      where: { id: billId },
      include: {
        property: true,
        payments: true
      }
    });

    if (!bill) {
      return res.status(404).json({ message: "Bill not found" });
    }

    res.status(200).json(bill);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch bill", error });
  }
};

/* ================= UPDATE BILL ================= */
export const updateBill = async (req: Request, res: Response) => {
  try {
    const billId = Number(req.params.id);
    const { amount, status, financialYear } = req.body;

    if (isNaN(billId)) {
      return res.status(400).json({ message: "Invalid bill id" });
    }

    const bill = await prisma.propertyTaxBill.update({
      where: { id: billId },
      data: {
        amount,
        status,
        financialYear
      }
    });

    res.status(200).json(bill);
  } catch (error) {
    res.status(400).json({ message: "Failed to update bill", error });
  }
};

/* ================= DELETE BILL ================= */
export const deleteBill = async (req: Request, res: Response) => {
  try {
    const billId = Number(req.params.id);

    if (isNaN(billId)) {
      return res.status(400).json({ message: "Invalid bill id" });
    }

    await prisma.propertyTaxBill.delete({
      where: { id: billId }
    });

    res.status(200).json({ message: "Bill deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: "Failed to delete bill", error });
  }
};

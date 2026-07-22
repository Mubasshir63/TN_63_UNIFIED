import { Response } from "express";
import { AuthRequest } from "../types/auth.ts";
import { prisma } from "../lib/prisma.ts";
import { BillType } from "../../generated/prisma/index.js";
import { getPaginatedResponse } from "../utils/pagination.ts";

export const downloadBill = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const { billType: rawBillType, enterConsumerNumber, enterPropertyId } = req.body;
        const normalizedBillType = rawBillType ? (rawBillType as string).toUpperCase() : undefined;

        if (!normalizedBillType || !Object.values(BillType).includes(normalizedBillType as any)) {
            return res.status(400).json({ message: "Invalid bill type" });
        }

        if (normalizedBillType === BillType.PROPERTY_TAX) {
            if (!enterPropertyId || typeof enterPropertyId !== "string") {
                return res.status(400).json({ message: "Property ID is required for Property Tax Bill" });
            }

            const bill = await prisma.bill.findFirst({
                where: {
                    billType: normalizedBillType as BillType,
                    propertyId: enterPropertyId,
                    userId: req.user.id
                }
            });

            if (!bill) {
                return res.status(404).json({ message: "Property Tax Bill not found or not owned by user" });
            }

            return res.status(200).json({
                success: true,
                message: "Bill retrieved successfully",
                bill: {
                    id: bill.id,
                    billType: normalizedBillType as BillType,
                    propertyId: bill.propertyId,
                    amount: bill.amount,
                    dueDate: bill.dueDate,
                    billMonth: bill.billMonth,
                    pdfUrl: bill.pdfUrl,
                    isPaid: bill.isPaid
                },
                pdfUrl: bill.pdfUrl
            });
        } else {
            if (!enterConsumerNumber || typeof enterConsumerNumber !== "string") {
                return res.status(400).json({ message: "Consumer number is required for Electricity/Water Bills" });
            }

            const bill = await prisma.bill.findFirst({
                where: {
                    billType: normalizedBillType as BillType,
                    consumerNumber: enterConsumerNumber,
                    userId: req.user.id
                }
            });

            if (!bill) {
                return res.status(404).json({ message: "Bill not found or not owned by user" });
            }

            return res.status(200).json({
                success: true,
                message: "Bill retrieved successfully",
                bill: {
                    id: bill.id,
                    billType: normalizedBillType as BillType,
                    consumerNumber: bill.consumerNumber,
                    amount: bill.amount,
                    dueDate: bill.dueDate,
                    billMonth: bill.billMonth,
                    pdfUrl: bill.pdfUrl,
                    isPaid: bill.isPaid
                },
                pdfUrl: bill.pdfUrl
            });
        }
    } catch (error: any) {
        console.error("Download Bill Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

export const getMyBills = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const { page, limit, skip, take } = req.pagination;

        const [bills, total] = await Promise.all([
            prisma.bill.findMany({
                where: {
                    userId: req.user.id
                },
                orderBy: { createdAt: "desc" },
                skip,
                take
            }),
            prisma.bill.count({
                where: {
                    userId: req.user.id
                }
            })
        ]);

        res.json(getPaginatedResponse(bills, total, page, limit));
    } catch (error: any) {
        console.error("Get My Bills Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

export const createBill = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user || (req.user.role !== "ADMIN" && req.user.role !== "OWNER")) {
            return res.status(403).json({ message: "Forbidden: Admin access required" });
        }

        const { userId, billType: rawBillType, amount, dueDate, billMonth, pdfUrl, propertyId, consumerNumber, isPaid } = req.body;
        const normalizedBillType = rawBillType ? (rawBillType as string).toUpperCase() : undefined;

        if (!userId || !normalizedBillType || !amount || !dueDate || !billMonth || !pdfUrl) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        if (!Object.values(BillType).includes(normalizedBillType as any)) {
            return res.status(400).json({ message: "Invalid bill type" });
        }

        if (normalizedBillType === BillType.PROPERTY_TAX && !propertyId) {
            return res.status(400).json({ message: "Property ID is required for Property Tax bills" });
        }

        if ((normalizedBillType === BillType.ELECTRICITY || normalizedBillType === BillType.WATER) && !consumerNumber) {
            return res.status(400).json({ message: "Consumer Number is required for Electricity/Water bills" });
        }

        const bill = await prisma.bill.create({
            data: {
                userId,
                billType: normalizedBillType as BillType,
                amount: parseFloat(amount),
                dueDate: new Date(dueDate),
                billMonth,
                pdfUrl,
                propertyId: propertyId || null,
                consumerNumber: consumerNumber || null,
                isPaid: isPaid || false
            }
        });

        res.status(201).json({ message: "Bill created successfully", bill });
    } catch (error: any) {
        console.error("Create Bill Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

export const getAllBills = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user || (req.user.role !== "ADMIN" && req.user.role !== "OWNER")) {
            return res.status(403).json({ message: "Forbidden: Admin access required" });
        }

        const { page, limit, skip, take } = req.pagination;

        const [bills, total] = await Promise.all([
            prisma.bill.findMany({
                include: {
                    user: {
                        select: {
                            id: true,
                            full_name: true,
                            mobile_number: true
                        }
                    }
                },
                orderBy: { createdAt: "desc" },
                skip,
                take
            }),
            prisma.bill.count()
        ]);

        res.json(getPaginatedResponse(bills, total, page, limit));
    } catch (error: any) {
        console.error("Get All Bills Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

export const deleteBill = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user || (req.user.role !== "ADMIN" && req.user.role !== "OWNER")) {
            return res.status(403).json({ message: "Forbidden: Admin access required" });
        }

        const { id } = req.params;

        const bill = await prisma.bill.findUnique({ where: { id: Number(id) } });

        if (!bill) {
            return res.status(404).json({ message: "Bill not found" });
        }

        await prisma.bill.delete({ where: { id: Number(id) } });

        res.json({ message: "Bill deleted successfully" });
    } catch (error: any) {
        console.error("Delete Bill Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};


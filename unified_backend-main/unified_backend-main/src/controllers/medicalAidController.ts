import { Response } from "express";
import { AuthRequest } from "../types/auth.ts";
import { prisma } from "../lib/prisma.ts";
import { RequestStatus } from "../../generated/prisma/index.js";
import { getPaginatedResponse } from "../utils/pagination.ts";

export const createRequest = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const {
            patientName,
            age,
            hospitalName,
            story,
            amountNeeded,
            paymentDetails,
            contactInfo,
            status, // Added status to destructuring
        } = req.body;

        const files = req.files as Express.Multer.File[];
        const documentUrls = files ? files.map((file) => file.path) : [];

        const parsedAge = Number(age);
        const parsedAmount = Number(amountNeeded);

        if (isNaN(parsedAge) || isNaN(parsedAmount)) {
            return res.status(400).json({ message: "Invalid age or amount provided" });
        }

        const normalizedStatus = (status ? (status as string).toUpperCase() : "PENDING") as RequestStatus;

        const medicalRequest = await prisma.medicalAid.create({
            data: {
                userId: req.user.id,
                patientName,
                age: parsedAge,
                hospitalName,
                story,
                amountNeeded: parsedAmount,
                paymentDetails,
                contactInfo,
                documents: documentUrls,
                status: normalizedStatus,
            },
        });

        res.status(201).json(medicalRequest);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const getAllRequests = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user || (req.user.role !== "ADMIN" && req.user.role !== "OWNER")) {
            return res.status(403).json({ message: "Forbidden: Admin access required" });
        }

        const { page, limit, skip, take } = req.pagination;

        const [requests, total] = await Promise.all([
            prisma.medicalAid.findMany({
                orderBy: { createdAt: "desc" },
                include: {
                    user: {
                        select: { full_name: true, mobile_number: true },
                    },
                },
                skip,
                take,
            }),
            prisma.medicalAid.count(),
        ]);

        res.json(getPaginatedResponse(requests, total, page, limit));
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const getMyRequests = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const { page, limit, skip, take } = req.pagination;

        const [requests, total] = await Promise.all([
            prisma.medicalAid.findMany({
                where: { userId: req.user.id },
                orderBy: { createdAt: "desc" },
                skip,
                take,
            }),
            prisma.medicalAid.count({ where: { userId: req.user.id } }),
        ]);

        res.json(getPaginatedResponse(requests, total, page, limit));
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const getRequestById = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const request = await prisma.medicalAid.findUnique({
            where: { id: Number(id) },
            include: {
                user: {
                    select: { full_name: true, mobile_number: true },
                },
            },
        });

        if (!request) return res.status(404).json({ message: "Request not found" });

        res.json(request);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const deleteRequest = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });
        const { id } = req.params;

        const request = await prisma.medicalAid.findUnique({
            where: { id: Number(id) },
        });

        if (!request) return res.status(404).json({ message: "Request not found" });

        // Allow owner or admin/owner role to delete
        if (request.userId !== req.user.id && req.user.role === "USER") {
            return res.status(403).json({ message: "Forbidden" });
        }

        await prisma.medicalAid.delete({ where: { id: Number(id) } });
        res.json({ message: "Request deleted successfully" });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const updateRequest = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });
        const { id } = req.params;
        const {
            patientName,
            age,
            hospitalName,
            story,
            amountNeeded,
            paymentDetails,
            contactInfo,
        } = req.body;

        const request = await prisma.medicalAid.findUnique({
            where: { id: Number(id) },
        });

        if (!request) return res.status(404).json({ message: "Request not found" });

        // Allow owner or admin/owner role to update
        if (request.userId !== req.user.id && req.user.role === "USER") {
            return res.status(403).json({ message: "Forbidden" });
        }

        const files = req.files as Express.Multer.File[];
        let documentUrls = request.documents;
        if (files && files.length > 0) {
            documentUrls = files.map((file) => file.path);
        }

        const updatedRequest = await prisma.medicalAid.update({
            where: { id: Number(id) },
            data: {
                patientName,
                age: age ? Number(age) : undefined,
                hospitalName,
                story,
                amountNeeded: amountNeeded ? parseFloat(amountNeeded) : undefined,
                paymentDetails,
                contactInfo,
                documents: documentUrls,
            },
        });

        res.json(updatedRequest);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

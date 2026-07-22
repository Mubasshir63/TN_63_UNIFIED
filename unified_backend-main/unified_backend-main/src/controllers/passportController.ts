import { Response } from "express";
import { AuthRequest } from "../types/auth.ts";
import { prisma } from "../lib/prisma.ts";
import { ServiceType, PassportType } from "../../generated/prisma/index.js";

export const createApplication = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const { type, applicantName, dob, placeOfBirth, aadharNumber } = req.body;
        const normalizedType = type ? (type as string).toUpperCase() : undefined;

        if (!normalizedType || !Object.values(PassportType).includes(normalizedType as any)) {
            return res.status(400).json({ message: "Valid Passport Type (FRESH, REISSUE, TATKAAL) is required" });
        }
        if (!applicantName || typeof applicantName !== "string") {
            return res.status(400).json({ message: "Applicant Name is required" });
        }
        if (!placeOfBirth || typeof placeOfBirth !== "string") {
            return res.status(400).json({ message: "Place of Birth is required" });
        }
        if (!aadharNumber || typeof aadharNumber !== "string") {
            return res.status(400).json({ message: "Aadhaar Number is required" });
        }
        if (!dob) {
            return res.status(400).json({ message: "Date of Birth is required" });
        }

        const dobDate = new Date(dob);
        if (isNaN(dobDate.getTime())) {
            return res.status(400).json({ message: "Invalid Date of Birth" });
        }

        const result = await prisma.$transaction(async (tx) => {
            const serviceRequest = await tx.serviceRequest.create({
                data: {
                    userId: req.user!.id,
                    serviceType: ServiceType.PASSPORT_APPLICATION,
                    status: "PENDING"
                }
            });

            const application = await tx.passportApplication.create({
                data: {
                    serviceRequestId: serviceRequest.id,
                    type: normalizedType as PassportType,
                    applicantName,
                    dob: dobDate,
                    placeOfBirth,
                    aadharNumber
                }
            });

            return { ...serviceRequest, details: application };
        });

        res.status(201).json(result);
    } catch (error: any) {
        console.error("Create Passport Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

import { getPaginatedResponse } from "../utils/pagination";

export const getMyApplications = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const { page, limit, skip, take } = req.pagination!;

        const whereClause = {
            userId: req.user.id,
            serviceType: ServiceType.PASSPORT_APPLICATION
        };

        const [requests, total] = await Promise.all([
            prisma.serviceRequest.findMany({
                where: whereClause,
                include: {
                    passportApplication: true
                },
                orderBy: { createdAt: "desc" },
                skip,
                take
            }),
            prisma.serviceRequest.count({ where: whereClause })
        ]);

        res.json(getPaginatedResponse(requests, total, page, limit));
    } catch (error: any) {
        console.error("Get Passport Applications Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

export const getApplicationById = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const { id } = req.params;

        if (typeof id !== "string") {
            return res.status(400).json({ message: "Invalid ID parameter" });
        }

        const request = await prisma.serviceRequest.findUnique({
            where: { id },
            include: { passportApplication: true }
        });

        if (!request) {
            return res.status(404).json({ message: "Request not found" });
        }

        if (request.userId !== req.user.id && req.user.role !== "ADMIN") {
            return res.status(403).json({ message: "Forbidden" });
        }

        if (request.serviceType !== ServiceType.PASSPORT_APPLICATION) {
            return res.status(400).json({ message: "Invalid Service Type" });
        }

        res.json(request);
    } catch (error: any) {
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

export const updateApplication = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const { id } = req.params;

        if (typeof id !== "string") {
            return res.status(400).json({ message: "Invalid ID parameter" });
        }

        const { type, applicantName, dob, placeOfBirth, aadharNumber } = req.body;
        const normalizedType = type ? (type as string).toUpperCase() : undefined;

        // Check if request exists
        const request = await prisma.serviceRequest.findUnique({
            where: { id },
            include: { passportApplication: true }
        });

        if (!request) {
            return res.status(404).json({ message: "Request not found" });
        }

        // Access Control - only owner can update
        if (request.userId !== req.user.id) {
            return res.status(403).json({ message: "Forbidden" });
        }

        if (request.serviceType !== ServiceType.PASSPORT_APPLICATION) {
            return res.status(400).json({ message: "Invalid Service Type" });
        }

        // Validate fields if provided
        if (normalizedType !== undefined && !Object.values(PassportType).includes(normalizedType as any)) {
            return res.status(400).json({ message: "Invalid Passport Type" });
        }
        if (applicantName !== undefined && (typeof applicantName !== "string" || !applicantName)) {
            return res.status(400).json({ message: "Invalid Applicant Name" });
        }
        if (placeOfBirth !== undefined && (typeof placeOfBirth !== "string" || !placeOfBirth)) {
            return res.status(400).json({ message: "Invalid Place of Birth" });
        }
        if (aadharNumber !== undefined && (typeof aadharNumber !== "string" || !aadharNumber)) {
            return res.status(400).json({ message: "Invalid Aadhaar Number" });
        }

        let dobDate;
        if (dob !== undefined) {
            dobDate = new Date(dob);
            if (isNaN(dobDate.getTime())) {
                return res.status(400).json({ message: "Invalid Date of Birth" });
            }
        }

        // Update the application
        const _updatedApplication = await prisma.passportApplication.update({
            where: { serviceRequestId: id },
            data: {
                ...(normalizedType && { type: normalizedType as PassportType }),
                ...(applicantName && { applicantName }),
                ...(dobDate && { dob: dobDate }),
                ...(placeOfBirth && { placeOfBirth }),
                ...(aadharNumber && { aadharNumber })
            }
        });

        const updatedRequest = await prisma.serviceRequest.findUnique({
            where: { id },
            include: { passportApplication: true }
        });

        res.json(updatedRequest);
    } catch (_error: any) {
        console.error("Update Passport Error:", _error);
        res.status(500).json({ message: "Internal Server Error", error: _error.message });
    }
};

export const getAllApplications = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user || (req.user.role !== "ADMIN" && req.user.role !== "OWNER")) {
            return res.status(403).json({ message: "Forbidden: Admin access required" });
        }

        const { page, limit, skip, take } = req.pagination!;

        const whereClause = {
            serviceType: ServiceType.PASSPORT_APPLICATION
        };

        const [requests, total] = await Promise.all([
            prisma.serviceRequest.findMany({
                where: whereClause,
                include: {
                    passportApplication: true,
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
            prisma.serviceRequest.count({ where: whereClause })
        ]);

        res.json(getPaginatedResponse(requests, total, page, limit));
    } catch (error: any) {
        console.error("Get All Passport Applications Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

export const deleteApplication = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const { id } = req.params;

        if (typeof id !== "string") {
            return res.status(400).json({ message: "Invalid ID parameter" });
        }

        const request = await prisma.serviceRequest.findUnique({
            where: { id },
            include: { passportApplication: true }
        });

        if (!request) {
            return res.status(404).json({ message: "Application not found" });
        }

        // Access Control: Allow owner or admin/owner role to delete
        if (request.userId !== req.user.id && req.user.role === "USER") {
            return res.status(403).json({ message: "Forbidden" });
        }

        if (request.serviceType !== ServiceType.PASSPORT_APPLICATION) {
            return res.status(400).json({ message: "Invalid Service Type" });
        }

        // Delete application (cascade will handle passportApplication)
        await prisma.serviceRequest.delete({ where: { id } });

        res.json({ message: "Application deleted successfully" });
    } catch (error: any) {
        console.error("Delete Passport Application Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};


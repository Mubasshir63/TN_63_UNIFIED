import { Response } from "express";
import { AuthRequest } from "../types/auth.ts";
import { prisma } from "../lib/prisma.ts";
import { ServiceType } from "../../generated/prisma/index.js";

export const createEnrollment = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const { fullName, dob, address } = req.body;
        const trimmedFullName = fullName?.toString().trim();
        const trimmedAddress = address?.toString().trim();

        if (!trimmedFullName || !dob || !trimmedAddress) {
            return res.status(400).json({ message: "All fields are required" });
        }
        if (trimmedFullName.length === 0) {
            return res.status(400).json({ message: "Full Name cannot be empty" });
        }
        if (trimmedAddress.length < 10) {
            return res.status(400).json({ message: "Address must be at least 10 characters" });
        }

        const dobDate = new Date(dob);
        if (isNaN(dobDate.getTime())) {
            return res.status(400).json({ message: "Invalid Date of Birth" });
        }

        const result = await prisma.$transaction(async (tx) => {
            const serviceRequest = await tx.serviceRequest.create({
                data: {
                    userId: req.user!.id,
                    serviceType: ServiceType.AADHAAR_ENROLLMENT,
                    status: "PENDING"
                }
            });

            const enrollment = await tx.aadhaarEnrollment.create({
                data: {
                    serviceRequestId: serviceRequest.id,
                    fullName: trimmedFullName,
                    dob: dobDate,
                    address: trimmedAddress,
                },
            });

            return { ...serviceRequest, details: enrollment };
        });

        res.status(201).json(result);
    } catch (error: any) {
        console.error("Create Aadhaar Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

import { getPaginatedResponse } from "../utils/pagination";

export const getMyEnrollments = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const { page, limit, skip, take } = req.pagination!;

        const whereClause = {
            userId: req.user.id,
            serviceType: ServiceType.AADHAAR_ENROLLMENT
        };

        const [requests, total] = await Promise.all([
            prisma.serviceRequest.findMany({
                where: whereClause,
                include: {
                    aadhaarEnrollment: true
                },
                orderBy: { createdAt: "desc" },
                skip,
                take
            }),
            prisma.serviceRequest.count({ where: whereClause })
        ]);

        res.json(getPaginatedResponse(requests, total, page, limit));
    } catch (error: any) {
        console.error("Get Aadhaar Enrollments Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

export const getEnrollmentById = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const { id } = req.params;

        if (typeof id !== "string") {
            return res.status(400).json({ message: "Invalid ID parameter" });
        }

        const request = await prisma.serviceRequest.findUnique({
            where: { id },
            include: { aadhaarEnrollment: true }
        });

        if (!request) {
            return res.status(404).json({ message: "Request not found" });
        }

        // Access Control
        if (request.userId !== req.user.id && req.user.role !== "ADMIN") {
            return res.status(403).json({ message: "Forbidden" });
        }

        if (request.serviceType !== ServiceType.AADHAAR_ENROLLMENT) {
            return res.status(400).json({ message: "Invalid Service Type" });
        }

        res.json(request);
    } catch (error: any) {
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

export const updateEnrollment = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const { id } = req.params;

        if (typeof id !== "string") {
            return res.status(400).json({ message: "Invalid ID parameter" });
        }

        const { fullName, dob, address } = req.body;

        const trimmedFullName = fullName !== undefined ? String(fullName).trim() : undefined;
        const trimmedAddress = address !== undefined ? String(address).trim() : undefined;

        // Check if request exists
        const request = await prisma.serviceRequest.findUnique({
            where: { id },
            include: { aadhaarEnrollment: true }
        });

        if (!request) {
            return res.status(404).json({ message: "Request not found" });
        }

        // Access Control - only owner can update
        if (request.userId !== req.user.id) {
            return res.status(403).json({ message: "Forbidden" });
        }

        if (request.serviceType !== ServiceType.AADHAAR_ENROLLMENT) {
            return res.status(400).json({ message: "Invalid Service Type" });
        }

        // Validate fields if provided
        if (trimmedFullName !== undefined && trimmedFullName.length === 0) {
            return res.status(400).json({ message: "Full Name cannot be empty" });
        }
        if (trimmedAddress !== undefined && trimmedAddress.length < 10) {
            return res.status(400).json({ message: "Address must be at least 10 characters" });
        }

        let dobDate;
        if (dob !== undefined) {
            dobDate = new Date(dob);
            if (isNaN(dobDate.getTime())) {
                return res.status(400).json({ message: "Invalid Date of Birth" });
            }
        }

        // Update the enrollment
        const _updatedEnrollment = await prisma.aadhaarEnrollment.update({
            where: { serviceRequestId: id },
            data: {
                ...(trimmedFullName !== undefined && { fullName: trimmedFullName }),
                ...(dobDate && { dob: dobDate }),
                ...(trimmedAddress !== undefined && { address: trimmedAddress }),
            },
        });

        const updatedRequest = await prisma.serviceRequest.findUnique({
            where: { id },
            include: { aadhaarEnrollment: true }
        });

        res.json(updatedRequest);
    } catch (_error: any) {
        console.error("Update Aadhaar Error:", _error);
        res.status(500).json({ message: "Internal Server Error", error: _error.message });
    }
};

export const getAllEnrollments = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user || (req.user.role !== "ADMIN" && req.user.role !== "OWNER")) {
            return res.status(403).json({ message: "Forbidden: Admin access required" });
        }

        const { page, limit, skip, take } = req.pagination!;

        const whereClause = {
            serviceType: ServiceType.AADHAAR_ENROLLMENT
        };

        const [requests, total] = await Promise.all([
            prisma.serviceRequest.findMany({
                where: whereClause,
                include: {
                    aadhaarEnrollment: true,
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
        console.error("Get All Aadhaar Enrollments Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

export const deleteEnrollment = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const { id } = req.params;

        if (typeof id !== "string") {
            return res.status(400).json({ message: "Invalid ID parameter" });
        }

        const request = await prisma.serviceRequest.findUnique({
            where: { id },
            include: { aadhaarEnrollment: true }
        });

        if (!request) {
            return res.status(404).json({ message: "Enrollment not found" });
        }

        // Access Control: Allow owner or admin/owner role to delete
        if (request.userId !== req.user.id && req.user.role === "USER") {
            return res.status(403).json({ message: "Forbidden" });
        }

        if (request.serviceType !== ServiceType.AADHAAR_ENROLLMENT) {
            return res.status(400).json({ message: "Invalid Service Type" });
        }

        // Delete enrollment (cascade will handle aadhaarEnrollment)
        await prisma.serviceRequest.delete({ where: { id } });

        res.json({ message: "Enrollment deleted successfully" });
    } catch (error: any) {
        console.error("Delete Aadhaar Enrollment Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};


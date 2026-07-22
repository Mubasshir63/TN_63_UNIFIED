import { Response } from "express";
import { AuthRequest } from "../types/auth.ts";
import { prisma } from "../lib/prisma.ts";
import { CertificateType } from "../../generated/prisma/index.js";
import { getPaginatedResponse } from "../utils/pagination.ts";

export const downloadCertificate = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const { certificateType: rawCertificateType, enterAadhaar, enterCertNumber } = req.body;
        const normalizedCertificateType = rawCertificateType ? (rawCertificateType as string).toUpperCase() : undefined;

        if (!normalizedCertificateType || !Object.values(CertificateType).includes(normalizedCertificateType as any)) {
            return res.status(400).json({ message: "Invalid certificate type" });
        }

        let certificate;

        if (normalizedCertificateType === CertificateType.AADHAAR_CARD) {
            if (!enterAadhaar || typeof enterAadhaar !== "string") {
                return res.status(400).json({ message: "Aadhaar number is required for Aadhaar Card" });
            }
            if (enterAadhaar.length !== 12 || !/^\d+$/.test(enterAadhaar)) {
                return res.status(400).json({ message: "Invalid Aadhaar number format (must be 12 digits)" });
            }

            certificate = await prisma.certificate.findFirst({
                where: {
                    certificateType: normalizedCertificateType as CertificateType,
                    aadhaarNumber: enterAadhaar,
                    userId: req.user.id
                }
            });

            if (!certificate) {
                return res.status(404).json({ message: "Aadhaar Card not found or not owned by user" });
            }

            return res.status(200).json({
                success: true,
                message: "Certificate retrieved successfully",
                certificate: {
                    id: certificate.id,
                    certificateType: certificate.certificateType,
                    aadhaarNumber: certificate.aadhaarNumber,
                    pdfUrl: certificate.pdfUrl,
                    issuedDate: certificate.issuedDate
                },
                pdfUrl: certificate.pdfUrl
            });
        } else {
            if (!enterCertNumber || typeof enterCertNumber !== "string" || enterCertNumber.length < 5) {
                return res.status(400).json({ message: "Certificate number is required and must be at least 5 characters" });
            }

            certificate = await prisma.certificate.findFirst({
                where: {
                    certificateType: normalizedCertificateType as CertificateType,
                    certificateNumber: enterCertNumber,
                    userId: req.user.id
                }
            });

            if (!certificate) {
                return res.status(404).json({ message: "Certificate not found or not owned by user" });
            }

            return res.status(200).json({
                success: true,
                message: "Certificate retrieved successfully",
                certificate: {
                    id: certificate.id,
                    certificateType: certificate.certificateType,
                    certificateNumber: certificate.certificateNumber,
                    pdfUrl: certificate.pdfUrl,
                    issuedDate: certificate.issuedDate
                },
                pdfUrl: certificate.pdfUrl
            });
        }
    } catch (error: any) {
        console.error("Download Certificate Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

export const getMyCertificates = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const { page, limit, skip, take } = req.pagination;

        const [certificates, total] = await Promise.all([
            prisma.certificate.findMany({
                where: {
                    userId: req.user.id
                },
                orderBy: { createdAt: "desc" },
                skip,
                take
            }),
            prisma.certificate.count({
                where: {
                    userId: req.user.id
                }
            })
        ]);

        res.json(getPaginatedResponse(certificates, total, page, limit));
    } catch (error: any) {
        console.error("Get My Certificates Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

export const createCertificate = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user || (req.user.role !== "ADMIN" && req.user.role !== "OWNER")) {
            return res.status(403).json({ message: "Forbidden: Admin access required" });
        }

        const { userId, certificateType: rawCertificateType, pdfUrl, issuedDate, aadhaarNumber, certificateNumber, expiryDate } = req.body;
        const normalizedCertificateType = rawCertificateType ? (rawCertificateType as string).toUpperCase() : undefined;

        if (!userId || !normalizedCertificateType || !pdfUrl || !issuedDate) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        if (!Object.values(CertificateType).includes(normalizedCertificateType as any)) {
            return res.status(400).json({ message: "Invalid certificate type" });
        }

        if (normalizedCertificateType === CertificateType.AADHAAR_CARD && !aadhaarNumber) {
            return res.status(400).json({ message: "Aadhaar number is required for Aadhaar Card" });
        }

        if (normalizedCertificateType !== CertificateType.AADHAAR_CARD && !certificateNumber) {
            return res.status(400).json({ message: "Certificate number is required" });
        }

        const certificate = await prisma.certificate.create({
            data: {
                userId: Number(userId),
                certificateType: normalizedCertificateType as CertificateType,
                pdfUrl,
                issuedDate: new Date(issuedDate),
                expiryDate: expiryDate ? new Date(expiryDate) : null,
                aadhaarNumber: aadhaarNumber || null,
                certificateNumber: certificateNumber || null
            }
        });

        res.status(201).json({ message: "Certificate created successfully", certificate });
    } catch (error: any) {
        console.error("Create Certificate Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

export const getAllCertificates = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user || (req.user.role !== "ADMIN" && req.user.role !== "OWNER")) {
            return res.status(403).json({ message: "Forbidden: Admin access required" });
        }

        const { page, limit, skip, take } = req.pagination;

        const [certificates, total] = await Promise.all([
            prisma.certificate.findMany({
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
            prisma.certificate.count()
        ]);

        res.json(getPaginatedResponse(certificates, total, page, limit));
    } catch (error: any) {
        console.error("Get All Certificates Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

export const deleteCertificate = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user || (req.user.role !== "ADMIN" && req.user.role !== "OWNER")) {
            return res.status(403).json({ message: "Forbidden: Admin access required" });
        }

        const { id } = req.params;
        const certificate = await prisma.certificate.findUnique({ where: { id: Number(id) } });

        if (!certificate) {
            return res.status(404).json({ message: "Certificate not found" });
        }

        await prisma.certificate.delete({ where: { id: Number(id) } });
        res.json({ message: "Certificate deleted successfully" });
    } catch (error: any) {
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

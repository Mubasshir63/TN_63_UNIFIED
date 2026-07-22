
import { Response } from "express";
import { AuthRequest } from "../types/auth";
import { prisma } from "../lib/prisma";
import { getPaginatedResponse } from "../utils/pagination";

export const startSOS = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const {
            deviceInfo,
            latitude,
            longitude,
            accuracy,
            speed,
            heading,
            batteryLevel,
            networkType,
            signalStrength
        } = req.body;

        if (!latitude || !longitude) {
            return res.status(400).json({
                message: "Location data (latitude and longitude) is required to start an SOS alert."
            });
        }

        const sosAlert = await prisma.sOSAlert.create({
            data: {
                userId,
                status: "ACTIVE",
                deviceInfo: deviceInfo || {},
                locations: {
                    create: {
                        latitude: Number(latitude),
                        longitude: Number(longitude),
                        accuracy: accuracy ? Number(accuracy) : null,
                        speed: speed ? Number(speed) : null,
                        heading: heading ? Number(heading) : null,
                        batteryLevel: batteryLevel ? Number(batteryLevel) : null,
                        networkType: networkType ? String(networkType) : null,
                        signalStrength: signalStrength ? Number(signalStrength) : null,
                    }
                }
            },
            include: {
                locations: true
            }
        });

        res.status(201).json(sosAlert);
    } catch (error) {
        console.error("Error starting SOS:", error);
        res.status(500).json({ message: "Failed to start SOS alert" });
    }
};

export const updateSOSLocation = async (req: AuthRequest, res: Response) => {
    try {
        const {
            sosAlertId,
            latitude,
            longitude,
            accuracy,
            speed,
            heading,
            batteryLevel,
            networkType,
            signalStrength
        } = req.body;

        const parsedSosAlertId = Number(sosAlertId);
        if (isNaN(parsedSosAlertId)) {
            return res.status(400).json({ message: "Invalid SOS Alert ID." });
        }

        if (!latitude || !longitude) {
            return res.status(400).json({ message: "Location data (latitude and longitude) is required for updates." });
        }

        // Ownership check
        const sosAlert = await prisma.sOSAlert.findUnique({
            where: { id: parsedSosAlertId }
        });

        if (!sosAlert) {
            return res.status(404).json({ message: "SOS Alert not found." });
        }

        if (sosAlert.userId !== req.user?.id) {
            return res.status(403).json({ message: "Forbidden: You do not own this SOS alert." });
        }

        const location = await prisma.sOSLocation.create({
            data: {
                sosAlertId: parsedSosAlertId,
                latitude: Number(latitude),
                longitude: Number(longitude),
                accuracy: accuracy ? Number(accuracy) : null,
                speed: speed ? Number(speed) : null,
                heading: heading ? Number(heading) : null,
                batteryLevel: batteryLevel ? Number(batteryLevel) : null,
                networkType: networkType ? String(networkType) : null,
                signalStrength: signalStrength ? Number(signalStrength) : null,
            },
        });

        res.status(201).json(location);
    } catch (error) {
        console.error("Error updating SOS location:", error);
        res.status(500).json({ message: "Failed to update location" });
    }
};

export const completeSOS = async (req: AuthRequest, res: Response) => {
    try {
        const { sosAlertId } = req.body;

        const parsedSosAlertId = Number(sosAlertId);
        if (isNaN(parsedSosAlertId)) {
            return res.status(400).json({ message: "Invalid SOS Alert ID." });
        }

        const alert = await prisma.sOSAlert.findUnique({ where: { id: parsedSosAlertId } });
        if (!alert) {
            return res.status(404).json({ message: "SOS Alert not found." });
        }

        // Ownership check
        if (alert.userId !== req.user?.id) {
            return res.status(403).json({ message: "Forbidden: You do not own this SOS alert." });
        }

        const updatedSOS = await prisma.sOSAlert.update({
            where: { id: parsedSosAlertId },
            data: {
                status: "COMPLETED",
                endedAt: new Date(),
            },
        });

        res.status(200).json(updatedSOS);
    } catch (error) {
        console.error("Error completing SOS:", error);
        res.status(500).json({ message: "Failed to complete SOS alert" });
    }
};

export const uploadSOSVideo = async (req: AuthRequest, res: Response) => {
    try {
        const { sosAlertId } = req.body;

        if (!req.file || !req.file.path) {
            return res.status(400).json({ message: "No video file provided" });
        }

        const parsedSosAlertId = Number(sosAlertId);
        if (isNaN(parsedSosAlertId)) {
            return res.status(400).json({ message: "Invalid SOS Alert ID." });
        }

        // Ownership check
        const sosAlert = await prisma.sOSAlert.findUnique({
            where: { id: parsedSosAlertId }
        });

        if (!sosAlert) {
            return res.status(404).json({ message: "SOS Alert not found." });
        }

        if (sosAlert.userId !== req.user?.id) {
            return res.status(403).json({ message: "Forbidden: You do not own this SOS alert." });
        }

        const videoUrl = req.file.path; // Cloudinary automatically provides this

        const updatedSOS = await prisma.sOSAlert.update({
            where: { id: parsedSosAlertId },
            data: { videoUrl }
        });

        res.status(200).json({ message: "Video uploaded successfully", videoUrl, sosAlert: updatedSOS });

    } catch (error) {
        console.error("Error uploading video:", error);
        res.status(500).json({ message: "Video upload failed" });
    }
}

export const getMySOSAlerts = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const { page, limit, skip, take } = req.pagination;

        const [alerts, total] = await Promise.all([
            prisma.sOSAlert.findMany({
                where: { userId: req.user.id },
                orderBy: { createdAt: "desc" },
                include: {
                    locations: {
                        take: 1,
                        orderBy: { timestamp: "desc" },
                    },
                },
                skip,
                take,
            }),
            prisma.sOSAlert.count({ where: { userId: req.user.id } }),
        ]);

        res.json(getPaginatedResponse(alerts, total, page, limit));
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

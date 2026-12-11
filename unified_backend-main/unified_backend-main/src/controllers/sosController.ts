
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

        if (!Number.isFinite(Number(latitude)) || !Number.isFinite(Number(longitude)) || latitude === "" || longitude === "") {
            return res.status(400).json({
                message: "Location data (latitude and longitude) is required to start an SOS alert."
            });
        }

        // One live SOS per person: if one is already running, add the new position to it.
        const running = await prisma.sOSAlert.findFirst({
            where: { userId, status: { in: ["ACTIVE", "ACKNOWLEDGED"] } },
            orderBy: { createdAt: "desc" },
        });
        if (running) {
            await prisma.sOSLocation.create({
                data: { sosAlertId: running.id, latitude: Number(latitude), longitude: Number(longitude) },
            });
            return res.status(200).json(running);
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

        if (!Number.isFinite(Number(latitude)) || !Number.isFinite(Number(longitude)) || latitude === "" || longitude === "" || latitude == null || longitude == null) {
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
        if (sosAlert.status === "COMPLETED") {
            return res.status(409).json({ message: "This SOS has already ended." });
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
        const isOfficial = req.user?.role === "ADMIN" || req.user?.role === "OWNER";
        if (alert.userId !== req.user?.id && !isOfficial) {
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


/** Officials: SOS alerts (active first, then recent) with the latest known location. */
export const getActiveSOSAlerts = async (_req: AuthRequest, res: Response) => {
    try {
        const alerts = await prisma.sOSAlert.findMany({
            orderBy: [{ status: "asc" }, { createdAt: "desc" }],
            take: 100,
            include: {
                user: { select: { id: true, full_name: true, mobile_number: true, profilePicture: true } },
                locations: { orderBy: { timestamp: "desc" }, take: 1 },
            },
        });
        res.json(alerts);
    } catch (error) {
        console.error("Error fetching SOS alerts:", error);
        res.status(500).json({ message: "Failed to fetch SOS alerts" });
    }
};


/** Officials: mark an SOS as seen / help dispatched. */
export const acknowledgeSOS = async (req: AuthRequest, res: Response) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id)) return res.status(400).json({ message: "Invalid SOS Alert ID." });
        const alert = await prisma.sOSAlert.findUnique({ where: { id } });
        if (!alert) return res.status(404).json({ message: "SOS Alert not found." });
        if (alert.status === "COMPLETED") return res.status(409).json({ message: "This SOS has already ended." });

        const updated = await prisma.sOSAlert.update({
            where: { id },
            data: {
                status: "ACKNOWLEDGED",
                acknowledgedAt: new Date(),
                acknowledgedBy: String(req.body?.by || "Control room"),
            },
        });
        res.json(updated);
    } catch (error) {
        console.error("Error acknowledging SOS:", error);
        res.status(500).json({ message: "Failed to acknowledge SOS alert" });
    }
};

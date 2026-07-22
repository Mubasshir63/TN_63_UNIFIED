import { Response } from "express";
import { AuthRequest } from "../types/auth.ts";
import { prisma } from "../lib/prisma.ts";
import { getPaginatedResponse } from "../utils/pagination.ts";

export const getVolunteerDrives = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const { page, limit, skip, take } = req.pagination;

        const [drives, total] = await Promise.all([
            prisma.volunteerDrive.findMany({
                where: {
                    eventDate: {
                        gte: new Date()
                    }
                },
                include: {
                    registrations: {
                        select: {
                            userId: true
                        }
                    }
                },
                orderBy: { eventDate: "asc" },
                skip,
                take
            }),
            prisma.volunteerDrive.count({
                where: {
                    eventDate: {
                        gte: new Date()
                    }
                }
            })
        ]);

        const drivesWithStats = drives.map(drive => ({
            id: drive.id,
            title: drive.title,
            description: drive.description,
            eventDate: drive.eventDate,
            startTime: drive.startTime,
            endTime: drive.endTime,
            location: drive.location,
            maxVolunteers: drive.maxVolunteers,
            currentRegistrations: drive.registrations.length,
            isUserRegistered: drive.registrations.some(r => r.userId === req.user!.id)
        }));

        res.json(getPaginatedResponse(drivesWithStats, total, page, limit));
    } catch (error: any) {
        console.error("Get Volunteer Drives Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

export const signUpForDrive = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const driveId = parseInt(req.params.driveId as string);

        if (isNaN(driveId)) {
            return res.status(400).json({ message: "Invalid drive ID" });
        }

        const drive = await prisma.volunteerDrive.findUnique({
            where: { id: driveId },
            include: {
                registrations: true
            }
        });

        if (!drive) {
            return res.status(404).json({ message: "Volunteer drive not found" });
        }

        const existingRegistration = await prisma.volunteerRegistration.findUnique({
            where: {
                driveId_userId: {
                    driveId,
                    userId: req.user.id
                }
            }
        });

        if (existingRegistration) {
            return res.status(400).json({ message: "You are already registered for this drive" });
        }

        if (drive.maxVolunteers && drive.registrations.length >= drive.maxVolunteers) {
            return res.status(400).json({ message: "This volunteer drive has reached maximum capacity" });
        }

        const registration = await prisma.volunteerRegistration.create({
            data: {
                driveId,
                userId: req.user.id
            },
            include: {
                drive: true
            }
        });

        res.status(201).json({
            success: true,
            message: "Successfully signed up for volunteer drive",
            registration
        });
    } catch (error: any) {
        console.error("Sign Up for Drive Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

export const getMyRegistrations = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const { page, limit, skip, take } = req.pagination;

        const [registrations, total] = await Promise.all([
            prisma.volunteerRegistration.findMany({
                where: {
                    userId: req.user.id
                },
                include: {
                    drive: true
                },
                orderBy: { createdAt: "desc" },
                skip,
                take
            }),
            prisma.volunteerRegistration.count({
                where: {
                    userId: req.user.id
                }
            })
        ]);

        res.json(getPaginatedResponse(registrations, total, page, limit));
    } catch (error: any) {
        console.error("Get My Registrations Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

export const cancelRegistration = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const driveId = parseInt(req.params.driveId as string);

        if (isNaN(driveId)) {
            return res.status(400).json({ message: "Invalid drive ID" });
        }

        const registration = await prisma.volunteerRegistration.findUnique({
            where: {
                driveId_userId: {
                    driveId,
                    userId: req.user.id
                }
            }
        });

        if (!registration) {
            return res.status(404).json({ message: "Registration not found" });
        }

        await prisma.volunteerRegistration.delete({
            where: {
                driveId_userId: {
                    driveId,
                    userId: req.user.id
                }
            }
        });

        res.json({ success: true, message: "Registration cancelled successfully" });
    } catch (error: any) {
        console.error("Cancel Registration Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

export const createDrive = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const { title, description, eventDate, startTime, endTime, location, maxVolunteers } = req.body;

        if (!title || typeof title !== "string" || title.length < 3) {
            return res.status(400).json({ message: "Title is required and must be at least 3 characters" });
        }

        if (!eventDate) {
            return res.status(400).json({ message: "Event date is required" });
        }

        const parsedDate = new Date(eventDate);
        if (isNaN(parsedDate.getTime())) {
            return res.status(400).json({ message: "Invalid event date format" });
        }

        if (!startTime || typeof startTime !== "string") {
            return res.status(400).json({ message: "Start time is required" });
        }

        if (!endTime || typeof endTime !== "string") {
            return res.status(400).json({ message: "End time is required" });
        }

        const drive = await prisma.volunteerDrive.create({
            data: {
                title,
                description: description || null,
                eventDate: parsedDate,
                startTime,
                endTime,
                location: location || null,
                maxVolunteers: maxVolunteers ? parseInt(maxVolunteers) : null
            }
        });

        res.status(201).json({
            success: true,
            message: "Volunteer drive created successfully",
            drive
        });
    } catch (error: any) {
        console.error("Create Drive Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

export const updateDrive = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const driveId = parseInt(req.params.driveId as string);

        if (isNaN(driveId)) {
            return res.status(400).json({ message: "Invalid drive ID" });
        }

        const drive = await prisma.volunteerDrive.findUnique({
            where: { id: driveId }
        });

        if (!drive) {
            return res.status(404).json({ message: "Volunteer drive not found" });
        }

        const { title, description, eventDate, startTime, endTime, location, maxVolunteers } = req.body;

        const updateData: any = {};

        if (title !== undefined) {
            if (typeof title !== "string" || title.length < 3) {
                return res.status(400).json({ message: "Title must be at least 3 characters" });
            }
            updateData.title = title;
        }

        if (description !== undefined) {
            updateData.description = description;
        }

        if (eventDate !== undefined) {
            const parsedDate = new Date(eventDate);
            if (isNaN(parsedDate.getTime())) {
                return res.status(400).json({ message: "Invalid event date format" });
            }
            updateData.eventDate = parsedDate;
        }

        if (startTime !== undefined) {
            updateData.startTime = startTime;
        }

        if (endTime !== undefined) {
            updateData.endTime = endTime;
        }

        if (location !== undefined) {
            updateData.location = location;
        }

        if (maxVolunteers !== undefined) {
            updateData.maxVolunteers = maxVolunteers ? parseInt(maxVolunteers) : null;
        }

        const updatedDrive = await prisma.volunteerDrive.update({
            where: { id: driveId },
            data: updateData
        });

        res.json({
            success: true,
            message: "Volunteer drive updated successfully",
            drive: updatedDrive
        });
    } catch (error: any) {
        console.error("Update Drive Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

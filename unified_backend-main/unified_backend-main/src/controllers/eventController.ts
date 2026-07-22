import { Response } from "express";
import { AuthRequest } from "../types/auth.ts";
import { prisma } from "../lib/prisma.ts";
import { EventCategory } from "../../generated/prisma/index.js";
import { getPaginatedResponse } from "../utils/pagination.ts";

export const getEvents = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const { category } = req.query;
        const { page, limit, skip, take } = req.pagination;

        const whereClause: any = {};

        if (category && category !== "ALL" && typeof category === "string") {
            if (!Object.values(EventCategory).includes(category as EventCategory)) {
                return res.status(400).json({ message: "Invalid event category" });
            }
            whereClause.category = category as EventCategory;
        }

        const [events, total] = await Promise.all([
            prisma.localEvent.findMany({
                where: whereClause,
                include: {
                    registrations: {
                        select: {
                            userId: true
                        }
                    }
                },
                orderBy: { createdAt: "desc" },
                skip,
                take
            }),
            prisma.localEvent.count({ where: whereClause })
        ]);

        const eventsWithStats = events.map(event => ({
            id: event.id,
            title: event.title,
            description: event.description,
            category: event.category,
            eventDate: event.eventDate,
            location: event.location,
            maxAttendees: event.maxAttendees,
            currentRegistrations: event.registrations.length,
            isUserRegistered: event.registrations.some(r => r.userId === req.user!.id)
        }));

        res.json(getPaginatedResponse(eventsWithStats, total, page, limit));
    } catch (error: any) {
        console.error("Get Events Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

export const registerForEvent = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const eventId = parseInt(req.params.eventId as string);

        if (isNaN(eventId)) {
            return res.status(400).json({ message: "Invalid event ID" });
        }

        const event = await prisma.localEvent.findUnique({
            where: { id: eventId },
            include: {
                registrations: true
            }
        });

        if (!event) {
            return res.status(404).json({ message: "Event not found" });
        }

        const existingRegistration = await prisma.eventRegistration.findUnique({
            where: {
                eventId_userId: {
                    eventId,
                    userId: req.user.id
                }
            }
        });

        if (existingRegistration) {
            return res.status(400).json({ message: "You are already registered for this event" });
        }

        if (event.maxAttendees && event.registrations.length >= event.maxAttendees) {
            return res.status(400).json({ message: "This event has reached maximum capacity" });
        }

        const registration = await prisma.eventRegistration.create({
            data: {
                eventId,
                userId: req.user.id
            },
            include: {
                event: true
            }
        });

        res.status(201).json({
            success: true,
            message: "Successfully registered for event",
            registration
        });
    } catch (error: any) {
        console.error("Register for Event Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

export const getMyEventRegistrations = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const { page, limit, skip, take } = req.pagination;

        const [registrations, total] = await Promise.all([
            prisma.eventRegistration.findMany({
                where: {
                    userId: req.user.id
                },
                include: {
                    event: true
                },
                orderBy: { createdAt: "desc" },
                skip,
                take
            }),
            prisma.eventRegistration.count({
                where: {
                    userId: req.user.id
                }
            })
        ]);

        res.json(getPaginatedResponse(registrations, total, page, limit));
    } catch (error: any) {
        console.error("Get My Event Registrations Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

export const cancelEventRegistration = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const eventId = parseInt(req.params.eventId as string);

        if (isNaN(eventId)) {
            return res.status(400).json({ message: "Invalid event ID" });
        }

        const registration = await prisma.eventRegistration.findUnique({
            where: {
                eventId_userId: {
                    eventId,
                    userId: req.user.id
                }
            }
        });

        if (!registration) {
            return res.status(404).json({ message: "Registration not found" });
        }

        await prisma.eventRegistration.delete({
            where: {
                eventId_userId: {
                    eventId,
                    userId: req.user.id
                }
            }
        });

        res.json({ success: true, message: "Event registration cancelled successfully" });
    } catch (error: any) {
        console.error("Cancel Event Registration Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

export const createEvent = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const { title, description, category, eventDate, location, maxAttendees } = req.body;

        if (!title || typeof title !== "string" || title.length < 3) {
            return res.status(400).json({ message: "Title is required and must be at least 3 characters" });
        }

        if (!category || !Object.values(EventCategory).includes(category as EventCategory)) {
            return res.status(400).json({ message: "Valid event category is required" });
        }

        if (!eventDate || typeof eventDate !== "string") {
            return res.status(400).json({ message: "Event date is required" });
        }

        if (!location || typeof location !== "string") {
            return res.status(400).json({ message: "Location is required" });
        }

        const event = await prisma.localEvent.create({
            data: {
                title,
                description: description || null,
                category: category as EventCategory,
                eventDate,
                location,
                maxAttendees: maxAttendees ? parseInt(maxAttendees) : null
            }
        });

        res.status(201).json({
            success: true,
            message: "Event created successfully",
            event
        });
    } catch (error: any) {
        console.error("Create Event Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

export const updateEvent = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const eventId = parseInt(req.params.eventId as string);

        if (isNaN(eventId)) {
            return res.status(400).json({ message: "Invalid event ID" });
        }

        const event = await prisma.localEvent.findUnique({
            where: { id: eventId }
        });

        if (!event) {
            return res.status(404).json({ message: "Event not found" });
        }

        const { title, description, category, eventDate, location, maxAttendees } = req.body;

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

        if (category !== undefined) {
            if (!Object.values(EventCategory).includes(category as EventCategory)) {
                return res.status(400).json({ message: "Invalid event category" });
            }
            updateData.category = category as EventCategory;
        }

        if (eventDate !== undefined) {
            updateData.eventDate = eventDate;
        }

        if (location !== undefined) {
            updateData.location = location;
        }

        if (maxAttendees !== undefined) {
            updateData.maxAttendees = maxAttendees ? parseInt(maxAttendees) : null;
        }

        const updatedEvent = await prisma.localEvent.update({
            where: { id: eventId },
            data: updateData
        });

        res.json({
            success: true,
            message: "Event updated successfully",
            event: updatedEvent
        });
    } catch (error: any) {
        console.error("Update Event Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

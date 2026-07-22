import { Response } from "express";
import { AuthRequest } from "../types/auth.ts";
import { prisma } from "../lib/prisma.ts";
import { getPaginatedResponse } from "../utils/pagination.ts";

// Get All Contacts (Admin Only)
export const getAllContacts = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user || (req.user.role !== "ADMIN" && req.user.role !== "OWNER")) {
            return res.status(403).json({ message: "Forbidden: Admin access required" });
        }

        const { page, limit, skip, take } = req.pagination;

        const [contacts, total] = await Promise.all([
            prisma.emergencyContact.findMany({
                include: {
                    user: {
                        select: {
                            id: true,
                            full_name: true,
                            mobile_number: true,
                        },
                    },
                },
                skip,
                take,
            }),
            prisma.emergencyContact.count(),
        ]);

        res.json(getPaginatedResponse(contacts, total, page, limit));
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

// Create Contact
export const createContact = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });
        const { name, phoneNumber } = req.body;

        if (!name || !phoneNumber) {
            return res.status(400).json({ message: "Name and phone number are required" });
        }

        const contact = await prisma.emergencyContact.create({
            data: {
                userId: req.user.id,
                name,
                phoneNumber,
            },
        });

        res.status(201).json(contact);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

// Get User's Contacts
export const getMyContacts = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const contacts = await prisma.emergencyContact.findMany({
            where: { userId: req.user.id },
        });
        res.json(contacts);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

// Update Contact
export const updateContact = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });
        const { id } = req.params;
        const { name, phoneNumber } = req.body;

        const contact = await prisma.emergencyContact.findUnique({
            where: { id: Number(id) },
        });

        if (!contact) {
            return res.status(404).json({ message: "Contact not found" });
        }

        // Allow owner or admin/owner role to update
        if (contact.userId !== req.user.id && req.user.role === "USER") {
            return res.status(403).json({ message: "Forbidden" });
        }

        const updated = await prisma.emergencyContact.update({
            where: { id: Number(id) },
            data: { name, phoneNumber },
        });

        res.json(updated);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

// Delete Contact
export const deleteContact = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });
        const { id } = req.params;

        const contact = await prisma.emergencyContact.findUnique({
            where: { id: Number(id) },
        });

        if (!contact) {
            return res.status(404).json({ message: "Contact not found" });
        }

        // Allow owner or admin/owner role to delete
        if (contact.userId !== req.user.id && req.user.role === "USER") {
            return res.status(403).json({ message: "Forbidden" });
        }

        await prisma.emergencyContact.delete({ where: { id: Number(id) } });

        res.json({ message: "Contact deleted successfully" });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

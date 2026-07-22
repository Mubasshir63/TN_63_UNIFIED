import { Request, Response } from "express";
import { AuthRequest } from "../types/auth.ts";
import { prisma } from "../lib/prisma.ts";

// Get Content by Key (public)
export const getContent = async (req: Request, res: Response) => {
    try {
        const key = req.params.key as string;
        const content = await prisma.appContent.findUnique({
            where: { key },
        });

        if (!content) {
            return res.status(404).json({ message: "Content not found" });
        }

        res.json(content);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

// Update Content (Admin/Owner only)
export const updateContent = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user || (req.user.role !== "ADMIN" && req.user.role !== "OWNER")) {
            return res.status(403).json({ message: "Forbidden" });
        }

        const key = req.params.key as string;
        const { title, content } = req.body;

        const updated = await prisma.appContent.upsert({
            where: { key },
            update: { title, content },
            create: { key, title, content },
        });

        res.json(updated);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

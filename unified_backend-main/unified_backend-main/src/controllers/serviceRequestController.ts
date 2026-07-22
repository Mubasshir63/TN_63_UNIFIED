import { Response } from "express";
import { AuthRequest } from "../types/auth.ts";
import { prisma } from "../lib/prisma.ts";

import { getPaginatedResponse } from "../utils/pagination";

export const getMyServiceRequests = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        const { page, limit, skip, take } = req.pagination!;

        const whereClause = {
            userId: req.user.id
        };

        const [requests, total] = await Promise.all([
            prisma.serviceRequest.findMany({
                where: whereClause,
                include: {
                    aadhaarEnrollment: true,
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
        console.error("Get Service Requests Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

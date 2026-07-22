import { Response } from "express";
import { prisma } from "../lib/prisma.ts";
import { messaging, subscribeToTopic } from "../lib/firebase.ts";
import { notificationQueue } from "../lib/queue.ts";
import { AnnouncementScope, NotificationType } from "../../generated/prisma/index.js";
import { getPaginatedResponse } from "../utils/pagination.ts";
import { AuthRequest } from "../types/auth.ts";
import * as fs from "fs";

// Register FCM Token
export const registerToken = async (req: AuthRequest, res: Response) => {
    try {
        const { token } = req.body;
        const userId = (req as any).user.id;

        if (!token) return res.status(400).json({ error: "Token is required" });

        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: { settings: true },
        });

        if (!user) return res.status(404).json({ error: "User not found" });

        // Add token if not exists
        if (!user.fcmTokens.includes(token)) {
            await prisma.user.update({
                where: { id: userId },
                data: {
                    fcmTokens: { push: token },
                },
            });

            // Auto-subscribe to topics ONLY if push is enabled
            const pushEnabled = user.settings?.pushNotifications ?? true;

            if (pushEnabled) {
                const topics = ["all_users"];
                if (user.state) topics.push(`state_${user.state.replace(/\s+/g, "_").toLowerCase()}`);
                if (user.district) topics.push(`district_${user.district.replace(/\s+/g, "_").toLowerCase()}`);

                for (const topic of topics) {
                    await subscribeToTopic([token], topic);
                }
            }
        }

        res.json({ message: "Token registered successfully" });
    } catch (error) {
        console.error("Error registering token:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

// Remove FCM Token (Logout)
export const removeToken = async (req: AuthRequest, res: Response) => {
    try {
        const { token } = req.body;
        const userId = (req as any).user.id;

        if (!token) return res.status(400).json({ error: "Token is required" });

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (user) {
            const updatedTokens = user.fcmTokens.filter((t) => t !== token);
            await prisma.user.update({
                where: { id: userId },
                data: { fcmTokens: updatedTokens },
            });
        }

        res.json({ message: "Token removed successfully" });
    } catch (error) {
        console.error("Error removing token:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

// Get Personal Notifications
export const getNotifications = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.id;
        if (!userId) return res.status(401).json({ error: "Unauthorized" });
        const { page, limit, skip, take } = req.pagination;

        const [notifications, total] = await Promise.all([
            prisma.notification.findMany({
                where: { userId },
                orderBy: { createdAt: "desc" },
                skip,
                take,
            }),
            prisma.notification.count({ where: { userId } }),
        ]);

        res.json(getPaginatedResponse(notifications, total, page, limit));
    } catch (error) {
        console.error("Error fetching notifications:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

// Mark as Read
export const markAsRead = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const userId = req.user?.id;
        if (!userId) return res.status(401).json({ error: "Unauthorized" });

        await prisma.notification.updateMany({
            where: { id: Number(id), userId },
            data: { isRead: true },
        });

        res.json({ message: "Marked as read" });
    } catch (error) {
        console.error("Error marking as read:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

// Get Announcements (Filtered by Location)
export const getAnnouncements = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.id;
        if (!userId) return res.status(401).json({ error: "Unauthorized" });

        const { page, limit, skip, take } = req.pagination;

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) return res.status(404).json({ error: "User not found" });

        const whereClause: any = {
            OR: [
                { scope: AnnouncementScope.NATIONAL },
                {
                    scope: AnnouncementScope.STATE,
                    targetLocation: user.state,
                },
                {
                    scope: AnnouncementScope.DISTRICT,
                    targetLocation: user.district,
                },
            ],
        };

        const [announcements, total] = await Promise.all([
            prisma.announcement.findMany({
                where: whereClause,
                orderBy: { createdAt: "desc" },
                skip,
                take,
            }),
            prisma.announcement.count({ where: whereClause }),
        ]);

        res.json(getPaginatedResponse(announcements, total, page, limit));
    } catch (error) {
        console.error("Error fetching announcements:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

// Admin: Send Announcement
export const sendAnnouncement = async (req: AuthRequest, res: Response) => {
    try {
        const { title, body, scope: rawScope, targetLocation, source, status, imageUrl, notify, sendNotification } = req.body;

        // Use 'notify' if present, otherwise fallback to 'sendNotification' (default true)
        const shouldNotify = notify !== undefined ? notify : (sendNotification !== undefined ? sendNotification : true);
        const normalizedScope = rawScope ? (rawScope as string).toUpperCase() : undefined;

        if (!normalizedScope || !Object.values(AnnouncementScope).includes(normalizedScope as any)) {
            return res.status(400).json({ error: "Valid announcement scope (NATIONAL, STATE, DISTRICT) is required" });
        }
        if (normalizedScope === AnnouncementScope.STATE && !targetLocation) {
            return res.status(400).json({ error: "Target location (State) is required for STATE scope" });
        }
        if (normalizedScope === AnnouncementScope.DISTRICT && !targetLocation) {
            return res.status(400).json({ error: "Target location (District) is required for DISTRICT scope" });
        }

        const announcement = await prisma.announcement.create({
            data: {
                title,
                body,
                scope: normalizedScope as AnnouncementScope,
                targetLocation: normalizedScope === AnnouncementScope.NATIONAL ? null : targetLocation,
                source,
                status,
                imageUrl,
                sendNotification: Boolean(shouldNotify),
            },
        });

        // Dispatch to Queue if notification enabled
        if (shouldNotify) {
            await notificationQueue.add("send-announcement", {
                announcementId: announcement.id,
            });
            console.log(`Announcement ${announcement.id} queued for delivery.`);
        }

        res.json({ message: "Announcement created" + (shouldNotify ? " and queued" : " (Dashboard only)"), announcement });
    } catch (error) {
        console.error("Error creating announcement:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

// Admin: Send Personal Notification
export const sendPersonalNotification = async (req: AuthRequest, res: Response) => {
    try {
        const { userId, title, body, type: rawType } = req.body;
        const normalizedType = rawType ? (rawType as string).toUpperCase() : undefined;

        if (!normalizedType || !Object.values(NotificationType).includes(normalizedType as any)) {
            return res.status(400).json({ message: "Invalid notification type" });
        }

        const parsedUserId = Number(userId);
        if (isNaN(parsedUserId)) {
            return res.status(400).json({ error: "Invalid userId provided" });
        }

        const user = await prisma.user.findUnique({
            where: { id: parsedUserId },
            include: { settings: true }, // Include settings
        });

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        // Create Notification in DB (Always create, regardless of push preference)
        const notification = await prisma.notification.create({
            data: {
                userId: parsedUserId,
                title,
                body,
                type: normalizedType as NotificationType,
            },
        });

        try {
            const pushEnabled = user.settings?.pushNotifications ?? true;
            fs.appendFileSync('debug_notification.txt', `Debug Notify: User ${userId}, Push: ${pushEnabled}, Tokens: ${user.fcmTokens.length}, Messaging: ${!!messaging}, SendFn: ${typeof messaging?.sendEachForMulticast}\n`);
            console.error(`Debug Notify: User ${userId}, Push: ${pushEnabled}, Tokens: ${user.fcmTokens.length}, Messaging: ${!!messaging}`);

            if (pushEnabled && user.fcmTokens.length > 0 && messaging) {
                const message = {
                    notification: { title, body },
                    data: {
                        type: "PERSONAL",
                        notificationId: String(notification.id),
                        subType: normalizedType,
                    },
                    tokens: user.fcmTokens,
                };

                const response = await messaging.sendEachForMulticast(message);

                // Cleanup invalid tokens if any
                if (response.failureCount > 0) {
                    const failedTokens: string[] = [];
                    response.responses.forEach((resp: any, idx: number) => {
                        if (!resp.success) {
                            failedTokens.push(user.fcmTokens[idx]);
                        }
                    });
                    // Optionally remove failed tokens here
                    if (failedTokens.length > 0) {
                        const updatedTokens = user.fcmTokens.filter(t => !failedTokens.includes(t));
                        await prisma.user.update({
                            where: { id: user.id },
                            data: { fcmTokens: updatedTokens }
                        });
                    }
                }

                return res.json({ message: "Notification sent (Push + DB)", successCount: response.successCount });
            } else if (pushEnabled && user.fcmTokens.length > 0 && !messaging) {
                console.warn(`Skipping FCM push notification for user ${userId} - Firebase not initialized`);
            }

            res.json({ message: "Notification saved to DB (Push skipped based on settings or no tokens)" });
        } catch (error) {
            fs.appendFileSync('debug_notification.txt', `Error: ${error}\n`);
            console.error("Error sending personal notification:", error);
            res.status(500).json({ error: "Internal server error" });
        }
    } catch (error) {
        console.error("Error sending personal notification:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

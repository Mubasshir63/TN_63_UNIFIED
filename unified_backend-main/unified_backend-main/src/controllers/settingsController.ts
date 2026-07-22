import { Response } from "express";
import { AuthRequest } from "../types/auth.ts";
import { prisma } from "../lib/prisma.ts";
import bcrypt from "bcrypt";
import { Language } from "../../generated/prisma/index.js";
import { subscribeToTopic, unsubscribeFromTopic } from "../lib/firebase.ts";

export const getSettings = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });

        let settings = await prisma.userSettings.findUnique({
            where: { userId: req.user.id },
        });

        if (!settings) {
            settings = await prisma.userSettings.create({
                data: { userId: req.user.id },
            });
        }

        res.json(settings);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const updateSettings = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });
        const { pushNotifications, emailNotifications, language } = req.body;
        const userId = req.user.id;

        let formattedLanguage = undefined;
        if (language) {
            formattedLanguage = (language as string).toUpperCase();
            if (!Object.values(Language).includes(formattedLanguage as any)) {
                return res.status(400).json({ message: "Invalid language. Supported: EN, HI, TA, ML" });
            }
        }

        const settings = await prisma.userSettings.upsert({
            where: { userId },
            update: {
                pushNotifications,
                emailNotifications,
                language: formattedLanguage as Language,
            },
            create: {
                userId,
                pushNotifications: pushNotifications ?? true,
                emailNotifications: emailNotifications ?? true,
                language: (formattedLanguage as Language) ?? Language.EN,
            },
        });

        if (pushNotifications !== undefined) {
            const user = await prisma.user.findUnique({ where: { id: userId } });
            if (user && user.fcmTokens.length > 0) {
                const topics = ["all_users"];
                if (user.state) topics.push(`state_${user.state.replace(/\s+/g, "_").toLowerCase()}`);
                if (user.district) topics.push(`district_${user.district.replace(/\s+/g, "_").toLowerCase()}`);

                if (pushNotifications) {
                    // Subscribe
                    for (const topic of topics) await subscribeToTopic(user.fcmTokens, topic);
                } else {
                    // Unsubscribe
                    for (const topic of topics) await unsubscribeFromTopic(user.fcmTokens, topic);
                }
            }
        }

        res.json(settings);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

// Change Password
export const changePassword = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) return res.status(401).json({ message: "Unauthorized" });
        const { oldPassword, newPassword } = req.body;

        const user = await prisma.user.findUnique({ where: { id: req.user.id } });
        if (!user) return res.status(404).json({ message: "User not found" });

        const valid = await bcrypt.compare(oldPassword, user.password);
        if (!valid) {
            return res.status(400).json({ message: "Incorrect old password" });
        }

        const hashed = await bcrypt.hash(newPassword, 10);
        await prisma.user.update({
            where: { id: user.id },
            data: { password: hashed },
        });

        res.json({ message: "Password updated successfully" });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

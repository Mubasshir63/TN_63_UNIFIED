import { Worker } from "bullmq";
import { prisma } from "../lib/prisma";
import { connection } from "../lib/queue";
import { messaging } from "../lib/firebase";
import { sendEmail } from "../lib/email";

const getTopic = (scope: string, location?: string | null) => {
    if (scope === "NATIONAL") return "all_users";
    if (scope === "STATE" && location) return `state_${location.replace(/\s+/g, "_").toLowerCase()}`;
    if (scope === "DISTRICT" && location) return `district_${location.replace(/\s+/g, "_").toLowerCase()}`;
    return null;
};

const worker = new Worker("notification-queue", async (job) => {
    try {
        const { announcementId } = job.data;
        console.log(`Processing announcement ${announcementId}`);

        const announcement = await prisma.announcement.findUnique({
            where: { id: announcementId },
        });

        if (!announcement) {
            console.error("Announcement not found");
            return;
        }

        const topic = getTopic(announcement.scope, announcement.targetLocation);
        if (topic && messaging) {
            console.log(`Sending FCM to topic: ${topic}`);
            await messaging.send({
                topic,
                notification: {
                    title: announcement.title,
                    body: announcement.body,
                },
                data: {
                    type: "ANNOUNCEMENT",
                    id: String(announcement.id),
                    click_action: "FLUTTER_NOTIFICATION_CLICK",
                }
            });
        } else if (topic && !messaging) {
            console.warn(`Skipping FCM notification - Firebase not initialized`);
        }

        let whereClause: any = {
            settings: { emailNotifications: true },
        };

        if (announcement.scope === "STATE" && announcement.targetLocation) {
            whereClause.state = announcement.targetLocation;
        } else if (announcement.scope === "DISTRICT" && announcement.targetLocation) {
            whereClause.district = announcement.targetLocation;
        }

        const users = await prisma.user.findMany({
            where: whereClause,
            select: { email: true },
        });

        console.log(`Found ${users.length} users for email.`);

        for (const user of users) {
            if (user.email) {
                await sendEmail(user.email, announcement.title, announcement.body);
            }
        }

    } catch (error) {
        console.error(`Error processing job ${job.id}:`, error);
        throw error;
    }
}, {
    connection: connection as any
});

worker.on("completed", (job) => {
    console.log(`Job ${job.id} completed!`);
});

worker.on("failed", (job, err) => {
    console.error(`Job ${job?.id} failed with ${err.message}`);
});

export default worker;

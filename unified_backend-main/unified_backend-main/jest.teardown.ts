import { notificationQueue } from "./src/lib/queue";
import { prisma } from "./src/lib/prisma";

export default async () => {
    console.log("Closing all connections...");

    // Close Redis/BullMQ queue connection
    if (process.env.NODE_ENV !== "test") {
        await notificationQueue.close();
    }

    // Disconnect Prisma
    await prisma.$disconnect();

    console.log("All connections closed successfully");
};

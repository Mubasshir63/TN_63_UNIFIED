import "dotenv/config";
import { Queue } from "bullmq";
import { ConnectionOptions } from "bullmq";

const REDIS_URL = process.env.REDIS_URL;

let connection: ConnectionOptions;

if (REDIS_URL) {
    const url = new URL(REDIS_URL);
    connection = {
        host: url.hostname,
        port: Number(url.port),
        username: url.username,
        password: url.password,
        tls: url.protocol === "rediss:" ? { rejectUnauthorized: false } : undefined,
        maxRetriesPerRequest: null,
        enableReadyCheck: false
    };
} else {
    connection = {
        host: process.env.REDIS_HOST || "localhost",
        port: Number(process.env.REDIS_PORT) || 6379,
        password: process.env.REDIS_PASSWORD,
    };
}

export { connection };

export const notificationQueue = new Queue("notification-queue", {
    connection: process.env.NODE_ENV === "test" ? {} as any : connection
});

if (process.env.NODE_ENV !== "test") {
    console.log("Redis Connection Config:", {
        host: connection.host,
        port: connection.port,
        hasPassword: !!connection.password,
        tls: !!connection.tls
    });
}

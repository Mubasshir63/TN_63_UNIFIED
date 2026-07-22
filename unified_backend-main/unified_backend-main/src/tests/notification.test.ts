import request from "supertest";
import { app } from "../server";
import { messaging, subscribeToTopic } from "../lib/firebase";
import { prisma } from "../lib/prisma";
import jwt from "jsonwebtoken";
import { notificationQueue } from "../lib/queue";
import * as fs from "fs";

// Mock Firebase
jest.mock("../lib/firebase", () => ({
    messaging: {
        subscribeToTopic: jest.fn(),
        send: jest.fn(),
        sendEachForMulticast: jest.fn().mockResolvedValue({ successCount: 1, failureCount: 0 }),
    },
    subscribeToTopic: jest.fn(),
}));

// Mock Prisma
jest.mock("../lib/prisma", () => ({
    prisma: {
        user: {
            findUnique: jest.fn(),
            update: jest.fn(),
            deleteMany: jest.fn(),
        },
        notification: {
            findMany: jest.fn(),
            create: jest.fn(),
            updateMany: jest.fn(),
            count: jest.fn(),
        },
        announcement: {
            findMany: jest.fn(),
            create: jest.fn(),
            count: jest.fn(),
        },
        $disconnect: jest.fn(),
    },
}));

// Mock Queue
jest.mock("../lib/queue", () => ({
    notificationQueue: {
        add: jest.fn(),
    },
}));

// Mock BullMQ
jest.mock("bullmq", () => ({
    Worker: jest.fn().mockImplementation(() => ({
        on: jest.fn(),
        close: jest.fn()
    })),
    Queue: jest.fn().mockImplementation(() => ({
        add: jest.fn(),
        close: jest.fn()
    }))
}));

describe("Notification System", () => {
    let userToken = "mock-user-token";
    let adminToken = "mock-admin-token";

    const mockUser = {
        id: 1,
        full_name: "Test Notif User",
        mobile_number: "9988776655",
        role: "USER",
        district: "Chennai",
        state: "Tamil Nadu",
        fcmTokens: [],
    };

    const _mockAdmin = {
        id: 2,
        role: "ADMIN",
    };

    beforeAll(async () => {
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    afterAll(async () => {
    });

    userToken = jwt.sign({ id: 1, role: "USER" }, "drftghjyhuj");
    adminToken = jwt.sign({ id: 2, role: "ADMIN" }, "drftghjyhuj");

    describe("Token Management", () => {
        it("should register an FCM token and subscribe if push enabled", async () => {
            (prisma.user.findUnique as jest.Mock).mockResolvedValue({
                ...mockUser,
                settings: { pushNotifications: true }
            });
            (prisma.user.update as jest.Mock).mockResolvedValue({ ...mockUser, fcmTokens: ["test-fcm-token"] });

            const res = await request(app)
                .post("/api/notifications/register-token")
                .set("Authorization", `Bearer ${userToken}`)
                .send({ token: "test-fcm-token" });

            expect(res.status).toBe(200);
            expect(prisma.user.update).toHaveBeenCalled();
            expect(subscribeToTopic).toHaveBeenCalled();
        });

        it("should register token but NOT subscribe if push disabled", async () => {
            (prisma.user.findUnique as jest.Mock).mockResolvedValue({
                ...mockUser,
                settings: { pushNotifications: false }
            });

            const res = await request(app)
                .post("/api/notifications/register-token")
                .set("Authorization", `Bearer ${userToken}`)
                .send({ token: "test-fcm-token-disabled" });

            expect(res.status).toBe(200);
            expect(subscribeToTopic).not.toHaveBeenCalled();
        });

        it("should remove an FCM token", async () => {
            (prisma.user.findUnique as jest.Mock).mockResolvedValue({ ...mockUser, fcmTokens: ["test-fcm-token"] });
            (prisma.user.update as jest.Mock).mockResolvedValue(mockUser);

            const res = await request(app)
                .post("/api/notifications/remove-token")
                .set("Authorization", `Bearer ${userToken}`)
                .send({ token: "test-fcm-token" });

            expect(res.status).toBe(200);
            expect(prisma.user.update).toHaveBeenCalled();
        });
    });

    describe("Announcements", () => {
        it("should create and queue announcement if notification enabled", async () => {
            (prisma.announcement.create as jest.Mock).mockResolvedValue({
                id: 1,
                title: "Test Announcement",
                status: "Active",
                sendNotification: true
            });

            const res = await request(app)
                .post("/api/notifications/announce")
                .set("Authorization", `Bearer ${adminToken}`)
                .send({
                    title: "Test Announcement",
                    body: "This is a test",
                    scope: "NATIONAL",
                    source: "Test Dept",
                    status: "Active",
                    sendNotification: true
                });

            expect(res.status).toBe(200);
            expect(res.body.message).toContain("queued");
            // Check queue addition
            expect(notificationQueue.add).toHaveBeenCalledWith("send-announcement", { announcementId: 1 });
        });

        it("should create but NOT queue announcement if notification disabled", async () => {
            (prisma.announcement.create as jest.Mock).mockResolvedValue({
                id: 2,
                title: "Dashboard Only",
                status: "Active",
                sendNotification: false
            });

            const res = await request(app)
                .post("/api/notifications/announce")
                .set("Authorization", `Bearer ${adminToken}`)
                .send({
                    title: "Dashboard Only",
                    body: "No push",
                    scope: "NATIONAL",
                    source: "Test Dept",
                    status: "Active",
                    sendNotification: false
                });

            expect(res.status).toBe(200);
            expect(res.body.message).toContain("Dashboard only");
            expect(notificationQueue.add).not.toHaveBeenCalledWith("send-announcement", { announcementId: 2 });
        });

        it("should fetch announcements for user", async () => {
            (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
            (prisma.announcement.findMany as jest.Mock).mockResolvedValue([
                { id: 1, title: "Test Announcement" }
            ]);
            (prisma.announcement.count as jest.Mock).mockResolvedValue(1);

            const res = await request(app)
                .get("/api/notifications/announcements")
                .set("Authorization", `Bearer ${userToken}`);

            expect(res.status).toBe(200);
            expect(Array.isArray(res.body.data)).toBe(true);
            expect(res.body.data[0].title).toBe("Test Announcement");
        });
    });

    describe("Personal Notifications", () => {
        it("should send a personal notification if push enabled", async () => {
            (prisma.user.findUnique as jest.Mock).mockResolvedValue({
                ...mockUser,
                fcmTokens: ["token1"],
                settings: { pushNotifications: true }
            });
            (prisma.notification.create as jest.Mock).mockResolvedValue({ id: 101 });

            const res = await request(app)
                .post("/api/notifications/notify-user")
                .set("Authorization", `Bearer ${adminToken}`)
                .send({
                    userId: 1,
                    title: "Personal Alert",
                    body: "You have a new message",
                    type: "OTHER",
                });

            if (res && res.status !== 200) {
                fs.appendFileSync('test_failure.txt', `Status: ${res.status}, Body: ${JSON.stringify(res.body)}\n`);
            }
            expect(res.status).toBe(200);
            expect(prisma.notification.create).toHaveBeenCalled();
            expect(messaging!.sendEachForMulticast).toHaveBeenCalled();
        });

        it("should skip push if push disabled, but save to DB", async () => {
            (prisma.user.findUnique as jest.Mock).mockResolvedValue({
                ...mockUser,
                fcmTokens: ["token1"],
                settings: { pushNotifications: false }
            });
            (prisma.notification.create as jest.Mock).mockResolvedValue({ id: 102 });

            const res = await request(app)
                .post("/api/notifications/notify-user")
                .set("Authorization", `Bearer ${adminToken}`)
                .send({
                    userId: 1,
                    title: "Personal Alert Disabled",
                    body: "You have a new message",
                    type: "OTHER",
                });

            expect(res.status).toBe(200);
            expect(prisma.notification.create).toHaveBeenCalled();
            expect(messaging!.sendEachForMulticast).not.toHaveBeenCalled();
            expect(res.body.message).toContain("Push skipped");
        });

        it("should fetch personal notifications", async () => {
            (prisma.notification.findMany as jest.Mock).mockResolvedValue([
                { id: 101, title: "Personal Alert" }
            ]);
            (prisma.notification.count as jest.Mock).mockResolvedValue(1);

            const res = await request(app)
                .get("/api/notifications/personal")
                .set("Authorization", `Bearer ${userToken}`);

            expect(res.status).toBe(200);
            expect(res.body.data[0].title).toBe("Personal Alert");
        });
    });
});

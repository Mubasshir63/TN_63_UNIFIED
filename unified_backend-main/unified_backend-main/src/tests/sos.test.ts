
import request from "supertest";
import { app } from "../server";
import { prisma } from "../lib/prisma";

// Mock Cloudinary
jest.mock("../lib/cloudinary", () => ({
    cloudinary: {
        config: jest.fn(),
        uploader: {
            upload: jest.fn(),
            destroy: jest.fn()
        },
        url: jest.fn()
    },
    videoStorage: {
        _handleFile: (req: any, file: any, cb: any) => {
            file.stream.resume();
            cb(null, {
                path: "https://res.cloudinary.com/demo/video/upload/v123456789/sos_videos/test-video.mp4",
                secure_url: "https://res.cloudinary.com/demo/video/upload/v123456789/sos_videos/test-video.mp4"
            });
        },
        _removeFile: (req: any, file: any, cb: any) => {
            cb(null);
        }
    },
    fileStorage: {
        _handleFile: (req: any, file: any, cb: any) => {
            file.stream.resume();
            cb(null, {
                path: "https://res.cloudinary.com/demo/image/upload/v123456789/test.jpg",
                secure_url: "https://res.cloudinary.com/demo/image/upload/v123456789/test.jpg"
            });
        },
        _removeFile: (req: any, file: any, cb: any) => cb(null)
    }
}));

describe("SOS Feature", () => {
    let token: string;
    let sosId: number;

    const testUser = {
        full_name: "Test SOS User",
        mobile_number: "8888888888",
        aadhar_number: "999999999999",
        password: "password123",
    };

    beforeAll(async () => {
        await prisma.user.deleteMany({
            where: { mobile_number: testUser.mobile_number },
        });

        await request(app).post("/api/users").send(testUser);

        const loginRes = await request(app).post("/api/users/login").send({
            mobile_number: testUser.mobile_number,
            password: testUser.password,
        });

        token = loginRes.body.token;
    });

    afterAll(async () => {
        await prisma.user.deleteMany({
            where: { mobile_number: testUser.mobile_number },
        });
        await prisma.$disconnect();
    });

    describe("POST /api/sos/start", () => {
        it("should fail without location data", async () => {
            const res = await request(app)
                .post("/api/sos/start")
                .set("Authorization", `Bearer ${token}`)
                .send({
                    deviceInfo: { model: "Test", os: "Test" }
                });

            expect(res.status).toBe(400);
            expect(res.body.message).toContain("Location data");
        });

        it("should start an SOS alert successfully", async () => {
            const res = await request(app)
                .post("/api/sos/start")
                .set("Authorization", `Bearer ${token}`)
                .send({
                    deviceInfo: { model: "Jest Test", os: "Test" },
                    latitude: 12.0,
                    longitude: 77.0
                });

            expect(res.status).toBe(201);
            expect(res.body.status).toBe("ACTIVE");
            sosId = res.body.id;
        });
    });

    describe("PATCH /api/sos/update-location", () => {
        it("should fail without SOS ID", async () => {
            const res = await request(app)
                .patch("/api/sos/update-location")
                .set("Authorization", `Bearer ${token}`)
                .send({
                    latitude: 12.1,
                    longitude: 77.1
                });

            expect(res.status).toBe(400);
            expect(res.body.message).toContain("SOS Alert ID");
        });

        it("should update SOS location successfully", async () => {
            const res = await request(app)
                .patch("/api/sos/update-location")
                .set("Authorization", `Bearer ${token}`)
                .send({
                    sosAlertId: sosId,
                    latitude: 12.1,
                    longitude: 77.1,
                    batteryLevel: 80,
                });

            expect(res.status).toBe(201);
            expect(res.body.latitude).toBe(12.1);
        });
    });

    describe("POST /api/sos/complete", () => {
        it("should fail for non-existent alert", async () => {
            const res = await request(app)
                .post("/api/sos/complete")
                .set("Authorization", `Bearer ${token}`)
                .send({ sosAlertId: 999999 });

            expect(res.status).toBe(404);
            expect(res.body.message).toBe("SOS Alert not found.");
        });

        it("should complete the SOS alert", async () => {
            const res = await request(app)
                .post("/api/sos/complete")
                .set("Authorization", `Bearer ${token}`)
                .send({ sosAlertId: sosId });

            expect(res.status).toBe(200);
            expect(res.body.status).toBe("COMPLETED");
            expect(res.body.endedAt).toBeDefined();
        });
    });

    describe("POST /api/sos/upload-video", () => {
        it("should upload video successfully", async () => {
            const res = await request(app)
                .post("/api/sos/upload-video")
                .set("Authorization", `Bearer ${token}`)
                .field("sosAlertId", sosId)
                .attach("video", Buffer.from("dummy video content"), "test-video.mp4");

            expect(res.status).toBe(200);
            expect(res.body.message).toBe("Video uploaded successfully");
            expect(res.body.videoUrl).toBeDefined();
            expect(res.body.sosAlert.videoUrl).toBeDefined();
        });

        it("should fail without video file", async () => {
            const res = await request(app)
                .post("/api/sos/upload-video")
                .set("Authorization", `Bearer ${token}`)
                .field("sosAlertId", sosId);

            expect(res.status).toBe(400);
            expect(res.body.message).toBe("No video file provided");
        });
    });
});

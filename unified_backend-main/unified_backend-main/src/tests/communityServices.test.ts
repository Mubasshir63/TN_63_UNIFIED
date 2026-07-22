import request from "supertest";
import { app } from "../server";
import { prisma } from "../lib/prisma";


// Mock BullMQ to prevent Redis connection
jest.mock("bullmq", () => ({
    Queue: jest.fn().mockImplementation(() => ({
        add: jest.fn(),
        close: jest.fn(),
    })),
    Worker: jest.fn().mockImplementation(() => ({
        close: jest.fn(),
        on: jest.fn(),
    })),
}));

describe("New API Services Tests", () => {
    let userToken: string;
    let adminToken: string;
    let userId: number;
    let adminId: number;

    const testUser = {
        full_name: "Test New Services User",
        mobile_number: "9999888877",
        aadhar_number: "999988887777",
        password: "password123",
    };

    const testAdmin = {
        full_name: "Test Admin User",
        mobile_number: "8888777766",
        aadhar_number: "888877776666",
        password: "admin123",
        role: "ADMIN"
    };

    beforeAll(async () => {
        await prisma.user.deleteMany({
            where: {
                OR: [
                    { mobile_number: testUser.mobile_number },
                    { mobile_number: testAdmin.mobile_number }
                ]
            },
        });

        // Create regular user
        const userRes = await request(app).post("/api/users").send(testUser);
        userId = userRes.body.user.id;

        const loginRes = await request(app).post("/api/users/login").send({
            mobile_number: testUser.mobile_number,
            password: testUser.password,
        });
        userToken = loginRes.body.token;

        // Create admin user
        const adminRes = await request(app).post("/api/users").send(testAdmin);
        adminId = adminRes.body.user.id;

        // Update admin role
        await prisma.user.update({
            where: { id: adminId },
            data: { role: "ADMIN" }
        });

        const adminLoginRes = await request(app).post("/api/users/login").send({
            mobile_number: testAdmin.mobile_number,
            password: testAdmin.password,
        });
        adminToken = adminLoginRes.body.token;
    });

    afterAll(async () => {
        await prisma.user.deleteMany({
            where: {
                OR: [
                    { id: userId },
                    { id: adminId }
                ]
            },
        });
        await prisma.$disconnect();
    });

    describe("Download Center - Certificates", () => {
        let _certificateId: number;

        beforeAll(async () => {
            // Create test certificate
            const cert = await prisma.certificate.create({
                data: {
                    certificateType: "BIRTH_CERTIFICATE",
                    certificateNumber: "BC-TEST-001",
                    userId: userId,
                    pdfUrl: "https://example.com/test.pdf",
                    issuedDate: new Date("2020-01-01")
                }
            });
            _certificateId = cert.id;
        });

        afterAll(async () => {
            await prisma.certificate.deleteMany({
                where: { userId }
            });
        });

        it("should download certificate with valid certificate number", async () => {
            const res = await request(app)
                .post("/api/certificates/download")
                .set("Authorization", `Bearer ${userToken}`)
                .send({
                    certificateType: "BIRTH_CERTIFICATE",
                    enterCertNumber: "BC-TEST-001"
                });

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.certificate).toBeDefined();
            expect(res.body.certificate.certificateNumber).toBe("BC-TEST-001");
            expect(res.body.pdfUrl).toBe("https://example.com/test.pdf");
        });

        it("should reject invalid certificate type", async () => {
            const res = await request(app)
                .post("/api/certificates/download")
                .set("Authorization", `Bearer ${userToken}`)
                .send({
                    certificateType: "INVALID_TYPE",
                    enterCertNumber: "BC-TEST-001"
                });

            expect(res.status).toBe(400);
            expect(res.body.message).toContain("Invalid certificate type");
        });

        it("should reject missing certificate number", async () => {
            const res = await request(app)
                .post("/api/certificates/download")
                .set("Authorization", `Bearer ${userToken}`)
                .send({
                    certificateType: "BIRTH_CERTIFICATE"
                });

            expect(res.status).toBe(400);
        });

        it("should return 404 for non-existent certificate", async () => {
            const res = await request(app)
                .post("/api/certificates/download")
                .set("Authorization", `Bearer ${userToken}`)
                .send({
                    certificateType: "BIRTH_CERTIFICATE",
                    enterCertNumber: "BC-NONEXISTENT"
                });

            expect(res.status).toBe(404);
            expect(res.body.message).toContain("not found or not owned by user");
        });

        it("should get user's certificate history", async () => {
            const res = await request(app)
                .get("/api/certificates/my")
                .set("Authorization", `Bearer ${userToken}`);

            expect(res.status).toBe(200);
            expect(Array.isArray(res.body.data)).toBe(true);
            expect(res.body.data.length).toBeGreaterThanOrEqual(1);
        });
    });

    describe("Download Center - Bills", () => {
        beforeAll(async () => {
            // Create test bill
            await prisma.bill.create({
                data: {
                    billType: "ELECTRICITY",
                    consumerNumber: "ELEC-TEST-001",
                    userId: userId,
                    amount: 1500.50,
                    dueDate: new Date("2026-03-15"),
                    billMonth: "February 2026",
                    pdfUrl: "https://example.com/bill.pdf",
                    isPaid: false
                }
            });
        });

        afterAll(async () => {
            await prisma.bill.deleteMany({
                where: { userId }
            });
        });

        it("should download bill with valid consumer number", async () => {
            const res = await request(app)
                .post("/api/bills/download")
                .set("Authorization", `Bearer ${userToken}`)
                .send({
                    billType: "ELECTRICITY",
                    enterConsumerNumber: "ELEC-TEST-001"
                });

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.bill).toBeDefined();
            expect(res.body.bill.consumerNumber).toBe("ELEC-TEST-001");
            expect(res.body.bill.amount).toBe(1500.50);
        });

        it("should reject invalid bill type", async () => {
            const res = await request(app)
                .post("/api/bills/download")
                .set("Authorization", `Bearer ${userToken}`)
                .send({
                    billType: "INVALID_BILL",
                    enterConsumerNumber: "ELEC-TEST-001"
                });

            expect(res.status).toBe(400);
        });

        it("should get user's bill history", async () => {
            const res = await request(app)
                .get("/api/bills/my")
                .set("Authorization", `Bearer ${userToken}`);

            expect(res.status).toBe(200);
            expect(Array.isArray(res.body.data)).toBe(true);
        });
    });

    describe("Volunteer Service", () => {
        let driveId: number;

        it("should allow admin to create a volunteer drive", async () => {
            const res = await request(app)
                .post("/api/volunteers/drives")
                .set("Authorization", `Bearer ${adminToken}`)
                .send({
                    title: "Test Volunteer Drive",
                    description: "Testing volunteer creation",
                    eventDate: "2026-05-01",
                    startTime: "9 AM",
                    endTime: "12 PM",
                    location: "Test Location",
                    maxVolunteers: 50
                });

            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.drive).toBeDefined();
            expect(res.body.drive.title).toBe("Test Volunteer Drive");
            driveId = res.body.drive.id;
        });

        it("should reject drive creation by regular user", async () => {
            const res = await request(app)
                .post("/api/volunteers/drives")
                .set("Authorization", `Bearer ${userToken}`)
                .send({
                    title: "Unauthorized Drive",
                    eventDate: "2026-05-01",
                    startTime: "9 AM",
                    endTime: "12 PM"
                });

            expect(res.status).toBe(403);
            expect(res.body.message).toContain("Admin or Owner role required");
        });

        it("should list volunteer drives", async () => {
            const res = await request(app)
                .get("/api/volunteers/drives")
                .set("Authorization", `Bearer ${userToken}`);

            expect(res.status).toBe(200);
            expect(res.body.data).toBeDefined();
            expect(Array.isArray(res.body.data)).toBe(true);
        });

        it("should allow user to sign up for drive", async () => {
            const res = await request(app)
                .post(`/api/volunteers/signup/${driveId}`)
                .set("Authorization", `Bearer ${userToken}`);

            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.message).toContain("signed up");
        });

        it("should prevent duplicate registration", async () => {
            const res = await request(app)
                .post(`/api/volunteers/signup/${driveId}`)
                .set("Authorization", `Bearer ${userToken}`);

            expect(res.status).toBe(400);
            expect(res.body.message).toContain("already registered");
        });

        it("should get user's volunteer registrations", async () => {
            const res = await request(app)
                .get("/api/volunteers/my-registrations")
                .set("Authorization", `Bearer ${userToken}`);

            expect(res.status).toBe(200);
            expect(Array.isArray(res.body.data)).toBe(true);
            expect(res.body.data.length).toBeGreaterThanOrEqual(1);
        });

        it("should allow admin to update drive", async () => {
            const res = await request(app)
                .put(`/api/volunteers/drives/${driveId}`)
                .set("Authorization", `Bearer ${adminToken}`)
                .send({
                    maxVolunteers: 100,
                    location: "Updated Location"
                });

            expect(res.status).toBe(200);
            expect(res.body.drive.maxVolunteers).toBe(100);
            expect(res.body.drive.location).toBe("Updated Location");
        });

        it("should allow user to cancel registration", async () => {
            const res = await request(app)
                .delete(`/api/volunteers/signup/${driveId}`)
                .set("Authorization", `Bearer ${userToken}`);

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
        });

        afterAll(async () => {
            await prisma.volunteerDrive.deleteMany({
                where: { id: driveId }
            });
        });
    });

    describe("Local Events", () => {
        let eventId: number;

        it("should allow admin to create an event", async () => {
            const res = await request(app)
                .post("/api/events")
                .set("Authorization", `Bearer ${adminToken}`)
                .send({
                    title: "Test Event",
                    description: "Testing event creation",
                    category: "WORKSHOPS",
                    eventDate: "May 15",
                    location: "Community Center",
                    maxAttendees: 100
                });

            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.event).toBeDefined();
            expect(res.body.event.category).toBe("WORKSHOPS");
            eventId = res.body.event.id;
        });

        it("should reject event creation by regular user", async () => {
            const res = await request(app)
                .post("/api/events")
                .set("Authorization", `Bearer ${userToken}`)
                .send({
                    title: "Unauthorized Event",
                    category: "SPORTS",
                    eventDate: "May 20",
                    location: "Stadium"
                });

            expect(res.status).toBe(403);
        });

        it("should list all events", async () => {
            const res = await request(app)
                .get("/api/events")
                .set("Authorization", `Bearer ${userToken}`);

            expect(res.status).toBe(200);
            expect(res.body.data).toBeDefined();
            expect(Array.isArray(res.body.data)).toBe(true);
        });

        it("should filter events by category", async () => {
            const res = await request(app)
                .get("/api/events?category=WORKSHOPS")
                .set("Authorization", `Bearer ${userToken}`);

            expect(res.status).toBe(200);
            expect(res.body.data).toBeDefined();
            res.body.data.forEach((event: any) => {
                expect(event.category).toBe("WORKSHOPS");
            });
        });

        it("should reject invalid category filter", async () => {
            const res = await request(app)
                .get("/api/events?category=INVALID")
                .set("Authorization", `Bearer ${userToken}`);

            expect(res.status).toBe(400);
        });

        it("should allow user to register for event", async () => {
            const res = await request(app)
                .post(`/api/events/register/${eventId}`)
                .set("Authorization", `Bearer ${userToken}`);

            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
        });

        it("should prevent duplicate event registration", async () => {
            const res = await request(app)
                .post(`/api/events/register/${eventId}`)
                .set("Authorization", `Bearer ${userToken}`);

            expect(res.status).toBe(400);
            expect(res.body.message).toContain("already registered");
        });

        it("should get user's event registrations", async () => {
            const res = await request(app)
                .get("/api/events/my-registrations")
                .set("Authorization", `Bearer ${userToken}`);

            expect(res.status).toBe(200);
            expect(Array.isArray(res.body.data)).toBe(true);
        });

        it("should allow admin to update event", async () => {
            const res = await request(app)
                .put(`/api/events/${eventId}`)
                .set("Authorization", `Bearer ${adminToken}`)
                .send({
                    title: "Updated Test Event",
                    maxAttendees: 150
                });

            expect(res.status).toBe(200);
            expect(res.body.event.title).toBe("Updated Test Event");
            expect(res.body.event.maxAttendees).toBe(150);
        });

        it("should allow user to cancel event registration", async () => {
            const res = await request(app)
                .delete(`/api/events/register/${eventId}`)
                .set("Authorization", `Bearer ${userToken}`);

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
        });

        afterAll(async () => {
            if (eventId) {
                await prisma.localEvent.deleteMany({
                    where: { id: eventId }
                });
            }
        });
    });
});

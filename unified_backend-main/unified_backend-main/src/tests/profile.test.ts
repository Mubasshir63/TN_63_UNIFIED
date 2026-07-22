import request from "supertest";
import { app } from "../server";
import { prisma } from "../lib/prisma";
import { Role } from "../../generated/prisma";
import bcrypt from "bcrypt";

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
    fileStorage: {
        _handleFile: (req: any, file: any, cb: any) => {
            file.stream.resume();
            cb(null, {
                path: "https://res.cloudinary.com/demo/image/upload/v123456789/unified_uploads/test-doc.jpg",
                secure_url: "https://res.cloudinary.com/demo/image/upload/v123456789/unified_uploads/test-doc.jpg"
            });
        },
        _removeFile: (req: any, file: any, cb: any) => {
            cb(null);
        }
    },
    videoStorage: {
        _handleFile: (req: any, file: any, cb: any) => {
            file.stream.resume();
            cb(null, {});
        },
        _removeFile: (req: any, file: any, cb: any) => cb(null)
    }
}));

describe("Profile Module Integration Tests", () => {
    let token: string;
    let userId: number;
    let medicalAidId: number;
    let contactId: number;

    const testUser = {
        full_name: "Profile Test User",
        mobile_number: "9988776655",
        aadhar_number: "112233445566",
        password: "password123",
    };

    beforeAll(async () => {
        // cleanup
        await prisma.user.deleteMany({
            where: { mobile_number: testUser.mobile_number },
        });

        // create user
        const res = await request(app).post("/api/users").send(testUser);
        userId = res.body.user.id;

        // login
        const loginRes = await request(app).post("/api/users/login").send({
            mobile_number: testUser.mobile_number,
            password: testUser.password,
        });
        token = loginRes.body.token;
    }, 30000);

    afterAll(async () => {
        await prisma.user.deleteMany({
            where: { mobile_number: testUser.mobile_number },
        });
        await prisma.$disconnect();
    });

    describe("Emergency Contacts", () => {
        it("should create an emergency contact", async () => {
            const res = await request(app)
                .post("/api/emergency-contacts")
                .set("Authorization", `Bearer ${token}`)
                .send({
                    name: "Mom",
                    phoneNumber: "1234567890"
                });

            expect(res.status).toBe(201);
            expect(res.body.name).toBe("Mom");
            contactId = res.body.id;
        });

        it("should list emergency contacts", async () => {
            const res = await request(app)
                .get("/api/emergency-contacts")
                .set("Authorization", `Bearer ${token}`);

            expect(res.status).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body.length).toBeGreaterThan(0);
        });

        it("should update an emergency contact", async () => {
            const res = await request(app)
                .put(`/api/emergency-contacts/${contactId}`)
                .set("Authorization", `Bearer ${token}`)
                .send({
                    name: "Mother",
                    phoneNumber: "0987654321"
                });

            expect(res.status).toBe(200);
            expect(res.body.name).toBe("Mother");
        });

        it("should delete an emergency contact", async () => {
            const res = await request(app)
                .delete(`/api/emergency-contacts/${contactId}`)
                .set("Authorization", `Bearer ${token}`);

            expect(res.status).toBe(200);
            expect(res.body.message).toContain("deleted");
        });
    });

    describe("Medical Aid Requests", () => {
        it("should create a medical aid request with valid data", async () => {
            const res = await request(app)
                .post("/api/medical-aid")
                .set("Authorization", `Bearer ${token}`)
                .field("patientName", "Test Patient")
                .field("age", 45)
                .field("hospitalName", "City Hospital")
                .field("story", "Needs urgent help")
                .field("amountNeeded", 50000)
                .field("paymentDetails", "upi@okicici")
                .field("contactInfo", "9876543210")
                // Attach dummy file
                .attach("documents", Buffer.from("dummy image"), "test.jpg");

            expect(res.status).toBe(201);
            expect(res.body.patientName).toBe("Test Patient");
            expect(res.body.documents.length).toBeGreaterThan(0);
            medicalAidId = res.body.id;
        });

        it("should forbid non-admin from getting all requests", async () => {
            const res = await request(app).get("/api/medical-aid").set("Authorization", `Bearer ${token}`);
            expect(res.status).toBe(403);
        });

        it("should allow admin to get all requests (feed)", async () => {
            // Create admin user
            const adminUser = {
                full_name: "Admin User",
                mobile_number: "9998887779",
                aadhar_number: "999999999000",
                password: await bcrypt.hash("password123", 10),
                role: Role.ADMIN
            };

            // Clean up if exists
            await prisma.user.deleteMany({ where: { mobile_number: adminUser.mobile_number } });

            await prisma.user.create({ data: adminUser });

            const loginRes = await request(app).post("/api/users/login").send({
                mobile_number: adminUser.mobile_number,
                password: "password123",
            });
            const adminToken = loginRes.body.token;

            const res = await request(app)
                .get("/api/medical-aid")
                .set("Authorization", `Bearer ${adminToken}`);

            expect(res.status).toBe(200);
            expect(Array.isArray(res.body.data)).toBe(true);

            // Cleanup admin
            await prisma.user.delete({ where: { mobile_number: adminUser.mobile_number } });
        });

        it("should get details of a specific request", async () => {
            const res = await request(app)
                .get(`/api/medical-aid/${medicalAidId}`)
                .set("Authorization", `Bearer ${token}`);

            expect(res.status).toBe(200);
            expect(res.body.id).toBe(medicalAidId);
        });

        it("should get user's own requests", async () => {
            const res = await request(app)
                .get("/api/medical-aid/my")
                .set("Authorization", `Bearer ${token}`);

            expect(res.status).toBe(200);
            expect(res.body.data.some((r: any) => r.id === medicalAidId)).toBe(true);
        });


        it("should update the request", async () => {
            const res = await request(app)
                .put(`/api/medical-aid/${medicalAidId}`)
                .set("Authorization", `Bearer ${token}`)
                .send({
                    patientName: "Updated Patient",
                    amountNeeded: 60000
                });

            expect(res.status).toBe(200);
            expect(res.body.patientName).toBe("Updated Patient");
            expect(res.body.amountNeeded).toBe(60000);
        });

        it("should delete the request", async () => {
            const res = await request(app)
                .delete(`/api/medical-aid/${medicalAidId}`)
                .set("Authorization", `Bearer ${token}`);

            expect(res.status).toBe(200);
        });
    });

    describe("Account Settings", () => {
        it("should get default settings", async () => {
            const res = await request(app)
                .get("/api/settings")
                .set("Authorization", `Bearer ${token}`);

            expect(res.status).toBe(200);
            // Check defaults
            expect(res.body.language).toBe("EN");
            expect(res.body.pushNotifications).toBe(true);
        });

        it("should update settings", async () => {
            const res = await request(app)
                .patch("/api/settings")
                .set("Authorization", `Bearer ${token}`)
                .send({
                    language: "TA",
                    emailNotifications: false
                });

            expect(res.status).toBe(200);
            expect(res.body.language).toBe("TA");
            expect(res.body.emailNotifications).toBe(false);
        });

        it("should change password", async () => {
            const res = await request(app)
                .post("/api/settings/change-password")
                .set("Authorization", `Bearer ${token}`)
                .send({
                    oldPassword: testUser.password,
                    newPassword: "newpassword456"
                });

            expect(res.status).toBe(200);
            expect(res.body.message).toBe("Password updated successfully");

            // Verify login with new password
            const loginRes = await request(app).post("/api/users/login").send({
                mobile_number: testUser.mobile_number,
                password: "newpassword456",
            });
            expect(loginRes.status).toBe(200);
        });
    });

    describe("App Content (Help/About)", () => {
        it("should retrieve 'help' content", async () => {
            // Ensure seeded
            await prisma.appContent.upsert({
                where: { key: "help" },
                update: {},
                create: { key: "help", title: "Help", content: {} }
            });

            const res = await request(app).get("/api/content/help");
            expect(res.status).toBe(200);
            expect(res.body.key).toBe("help");
        });
    });


    describe("Profile Picture", () => {
        it("should upload and update profile picture", async () => {
            const res = await request(app)
                .put("/api/users/me/profile-picture")
                .set("Authorization", `Bearer ${token}`)
                .attach("profilePicture", Buffer.from("dummy image"), "profile.jpg");

            expect(res.status).toBe(200);
            expect(res.body.message).toBe("Profile picture updated successfully");
            expect(res.body.user.profilePicture).toBeDefined();
            expect(res.body.user.profilePicture).toContain("http"); // Cloudinary mock returns url
        });

        it("should fail if no file uploaded", async () => {
            const res = await request(app)
                .put("/api/users/me/profile-picture")
                .set("Authorization", `Bearer ${token}`);

            expect(res.status).toBe(400);
            expect(res.body.message).toBe("No file uploaded");
        });
    });

    describe("History Endpoints", () => {
        it("should fetch SOS history", async () => {
            const res = await request(app)
                .get("/api/sos/my")
                .set("Authorization", `Bearer ${token}`);
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body.data)).toBe(true);
        });

        it("should fetch Issue Reports history", async () => {
            const res = await request(app)
                .get(`/api/issues/user/${userId}`)
                .set("Authorization", `Bearer ${token}`);
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body.data)).toBe(true);
        });
    });
});

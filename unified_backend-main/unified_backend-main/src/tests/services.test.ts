import request from "supertest";
import { app } from "../server";
import { prisma } from "../lib/prisma";

describe("Unified Services Feature", () => {
    let token: string;
    let userId: number;
    let adminToken: string;
    let adminUserId: number;

    const testUser = {
        full_name: "Test Service User",
        mobile_number: "7777700001", // Unique for this test
        aadhar_number: "111122220001", // Unique for this test
        password: "password123",
    };

    const adminUser = {
        full_name: "Admin User",
        mobile_number: "8888800001",
        aadhar_number: "222233330001",
        password: "admin123",
        role: "ADMIN"
    };

    beforeAll(async () => {
        // Cleanup potential leftovers
        await prisma.user.deleteMany({
            where: {
                OR: [
                    { mobile_number: testUser.mobile_number },
                    { mobile_number: adminUser.mobile_number }
                ]
            },
        });

        // Create Regular User
        const res = await request(app).post("/api/users").send(testUser);
        userId = res.body.user.id;

        // Login as Regular User
        const loginRes = await request(app).post("/api/users/login").send({
            mobile_number: testUser.mobile_number,
            password: testUser.password,
        });
        token = loginRes.body.token;

        // Create Admin User
        const adminRegRes = await request(app).post("/api/users").send(adminUser);
        adminUserId = adminRegRes.body.user.id;

        // Login as Admin
        const adminLoginRes = await request(app).post("/api/users/login").send({
            mobile_number: adminUser.mobile_number,
            password: adminUser.password,
        });
        adminToken = adminLoginRes.body.token;
    });

    afterAll(async () => {
        // Cleanup
        await prisma.user.deleteMany({
            where: {
                id: { in: [userId, adminUserId] }
            },
        });
        await prisma.$disconnect();
    });

    describe("Aadhaar Enrollment", () => {
        let requestId: string;

        it("should create an Aadhaar enrollment", async () => {
            const res = await request(app)
                .post("/api/aadhaar")
                .set("Authorization", `Bearer ${token}`)
                .send({
                    fullName: "Test Aadhaar Applicant",
                    dob: "1990-01-01",
                    address: "123, Test Street, Test City, 123456"
                });

            expect(res.status).toBe(201);
            expect(res.body.id).toBeDefined(); // UUID
            expect(res.body.serviceType).toBe("AADHAAR_ENROLLMENT");
            expect(res.body.details).toBeDefined();
            expect(res.body.details.fullName).toBe("Test Aadhaar Applicant");

            requestId = res.body.id;
        });

        it("should validate bad input", async () => {
            const res = await request(app)
                .post("/api/aadhaar")
                .set("Authorization", `Bearer ${token}`)
                .send({
                    fullName: "Too Short Address",
                    dob: "1990-01-01",
                    address: "Short"
                });
            expect(res.status).toBe(400);
        });

        it("should get details by ID", async () => {
            const res = await request(app)
                .get(`/api/aadhaar/${requestId}`)
                .set("Authorization", `Bearer ${token}`);

            expect(res.status).toBe(200);
            expect(res.body.id).toBe(requestId);
            expect(res.body.aadhaarEnrollment).toBeDefined();
        });

        it("should list my enrollments", async () => {
            const res = await request(app)
                .get("/api/aadhaar/my")
                .set("Authorization", `Bearer ${token}`);

            expect(res.status).toBe(200);
            expect(Array.isArray(res.body.data)).toBe(true);
            expect(res.body.data.length).toBeGreaterThanOrEqual(1);
            expect(res.body.data[0].serviceType).toBe("AADHAAR_ENROLLMENT");
            expect(res.body.pagination).toBeDefined();
        });

        it("should update an enrollment", async () => {
            const res = await request(app)
                .put(`/api/aadhaar/${requestId}`)
                .set("Authorization", `Bearer ${token}`)
                .send({
                    fullName: "Updated Aadhaar Name",
                    address: "456, Updated Street, Updated City, 654321"
                });

            expect(res.status).toBe(200);
            expect(res.body.aadhaarEnrollment.fullName).toBe("Updated Aadhaar Name");
            expect(res.body.aadhaarEnrollment.address).toBe("456, Updated Street, Updated City, 654321");
        });

        it("should delete an enrollment (owner)", async () => {
            const res = await request(app)
                .delete(`/api/aadhaar/${requestId}`)
                .set("Authorization", `Bearer ${token}`);

            expect(res.status).toBe(200);
            expect(res.body.message).toBe("Enrollment deleted successfully");
        });
    });

    describe("Aadhaar Admin Operations", () => {
        let testEnrollmentId: string;

        beforeAll(async () => {
            // Create a test enrollment
            const enrollmentRes = await request(app)
                .post("/api/aadhaar")
                .set("Authorization", `Bearer ${token}`)
                .send({
                    fullName: "Test Admin Enrollment",
                    dob: "1990-01-01",
                    address: "123, Test Street, Test City, 123456"
                });
            testEnrollmentId = enrollmentRes.body.id;
        });

        it("should get all enrollments (admin only)", async () => {
            const res = await request(app)
                .get("/api/aadhaar")
                .set("Authorization", `Bearer ${adminToken}`);

            expect(res.status).toBe(200);
            expect(Array.isArray(res.body.data)).toBe(true);
            expect(res.body.pagination).toBeDefined();
        });

        it("should deny regular user from getting all enrollments", async () => {
            const res = await request(app)
                .get("/api/aadhaar")
                .set("Authorization", `Bearer ${token}`);

            expect(res.status).toBe(403);
        });

        it("should allow admin to delete any enrollment", async () => {
            const res = await request(app)
                .delete(`/api/aadhaar/${testEnrollmentId}`)
                .set("Authorization", `Bearer ${adminToken}`);

            expect(res.status).toBe(200);
        });
    });

    describe("Passport Application", () => {

        let requestId: string;

        it("should create a Passport application", async () => {
            const res = await request(app)
                .post("/api/passport")
                .set("Authorization", `Bearer ${token}`)
                .send({
                    type: "TATKAAL",
                    applicantName: "Test Passport Applicant",
                    dob: "1995-05-05",
                    placeOfBirth: "Test City",
                    aadharNumber: "111122223333"
                });

            expect(res.status).toBe(201);
            expect(res.body.id).toBeDefined();
            expect(res.body.serviceType).toBe("PASSPORT_APPLICATION");
            expect(res.body.details).toBeDefined();
            expect(res.body.details.type).toBe("TATKAAL");

            requestId = res.body.id;
        });

        it("should fail with invalid type", async () => {
            const res = await request(app)
                .post("/api/passport")
                .set("Authorization", `Bearer ${token}`)
                .send({
                    type: "INVALID_TYPE",
                    applicantName: "Test",
                    dob: "1995-05-05",
                    placeOfBirth: "Test",
                    aadharNumber: "111122223333"
                });
            expect(res.status).toBe(400);
        });

        it("should get details by ID", async () => {
            const res = await request(app)
                .get(`/api/passport/${requestId}`)
                .set("Authorization", `Bearer ${token}`);

            expect(res.status).toBe(200);
            expect(res.body.passportApplication).toBeDefined();
            expect(res.body.passportApplication.placeOfBirth).toBe("Test City");
        });

        it("should update an application", async () => {
            const res = await request(app)
                .put(`/api/passport/${requestId}`)
                .set("Authorization", `Bearer ${token}`)
                .send({
                    applicantName: "Updated Passport Name",
                    placeOfBirth: "Updated City"
                });

            expect(res.status).toBe(200);
            expect(res.body.passportApplication.applicantName).toBe("Updated Passport Name");
            expect(res.body.passportApplication.placeOfBirth).toBe("Updated City");
        });

        it("should delete an application (owner)", async () => {
            const res = await request(app)
                .delete(`/api/passport/${requestId}`)
                .set("Authorization", `Bearer ${token}`);

            expect(res.status).toBe(200);
            expect(res.body.message).toBe("Application deleted successfully");
        });
    });

    describe("Passport Admin Operations", () => {
        let testApplicationId: string;

        beforeAll(async () => {
            // Create a test application
            const appRes = await request(app)
                .post("/api/passport")
                .set("Authorization", `Bearer ${token}`)
                .send({
                    type: "TATKAAL",
                    applicantName: "Test Admin Application",
                    dob: "1995-05-05",
                    placeOfBirth: "Test City",
                    aadharNumber: "111122223333"
                });
            testApplicationId = appRes.body.id;
        });

        it("should get all applications (admin only)", async () => {
            const res = await request(app)
                .get("/api/passport")
                .set("Authorization", `Bearer ${adminToken}`);

            expect(res.status).toBe(200);
            expect(Array.isArray(res.body.data)).toBe(true);
            expect(res.body.pagination).toBeDefined();
        });

        it("should deny regular user from getting all applications", async () => {
            const res = await request(app)
                .get("/api/passport")
                .set("Authorization", `Bearer ${token}`);

            expect(res.status).toBe(403);
        });

        it("should allow admin to delete any application", async () => {
            const res = await request(app)
                .delete(`/api/passport/${testApplicationId}`)
                .set("Authorization", `Bearer ${adminToken}`);

            expect(res.status).toBe(200);
        });
    });

    describe("Unified Service Requests", () => {
        beforeAll(async () => {
            // Ensure we have at least one of each for this test
            await request(app)
                .post("/api/aadhaar")
                .set("Authorization", `Bearer ${token}`)
                .send({
                    fullName: "Combined Aadhaar Test",
                    dob: "1990-01-01",
                    address: "123 Test St"
                });

            await request(app)
                .post("/api/passport")
                .set("Authorization", `Bearer ${token}`)
                .send({
                    type: "TATKAAL",
                    applicantName: "Combined Passport Test",
                    dob: "1995-05-05",
                    placeOfBirth: "Test City",
                    aadharNumber: "111122223333"
                });
        });

        it("should list all service requests for the user", async () => {
            const res = await request(app)
                .get("/api/service-requests/my")
                .set("Authorization", `Bearer ${token}`);

            expect(res.status).toBe(200);
            expect(Array.isArray(res.body.data)).toBe(true);
            expect(res.body.data.length).toBeGreaterThanOrEqual(2);

            // Check that both service types are present
            const serviceTypes = res.body.data.map((req: any) => req.serviceType);
            expect(serviceTypes).toContain("AADHAAR_ENROLLMENT");
            expect(serviceTypes).toContain("PASSPORT_APPLICATION");
            expect(res.body.pagination).toBeDefined();
        });
    });
});

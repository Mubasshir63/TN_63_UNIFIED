import { Request, Response } from "express";
import { prisma } from "../lib/prisma.ts";
import {
    IssueType,
    SOSStatus,
    RequestStatus,
    ServiceType,
    PassportType,
    CertificateType,
    BillType,
    EventCategory,
    NotificationType
} from "../../generated/prisma/index.js";

export const seedUserData = async (req: Request, res: Response) => {
    try {
        const userId = parseInt(String(req.params.userId) || "125");

        if (isNaN(userId)) {
            return res.status(400).json({ message: "Invalid User ID" });
        }

        // 1. Ensure User Exists
        let user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) {
            user = await prisma.user.create({
                data: {
                    id: userId,
                    full_name: "Test User 125",
                    mobile_number: "9999999125",
                    aadhar_number: "123456789125",
                    password: "hashed_placeholder",
                    district: "Chennai",
                    state: "Tamil Nadu",
                    // Valid placeholder image
                    profilePicture: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=256&q=80"
                }
            });
            console.log(`Created User ${userId}`);
        } else {
            // Update profile picture if missing
            if (!user.profilePicture) {
                await prisma.user.update({
                    where: { id: userId },
                    data: { profilePicture: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=256&q=80" }
                });
            }
        }

        // 2. Notifications (20+ records)
        await prisma.notification.deleteMany({ where: { userId } });
        const notificationsData = [
            { title: "Welcome", body: "Welcome to Gov Unified! We are glad to have you.", type: NotificationType.OTHER, isRead: true, offsetDays: 365 },
            // Bills
            { title: "Electricity Bill Generated", body: "Bill for January 2026 is available. Amount: ₹500", type: NotificationType.BILL, isRead: true, offsetDays: 25 },
            { title: "Water Bill Generated", body: "Bill for January 2026 is available. Amount: ₹450", type: NotificationType.BILL, isRead: true, offsetDays: 20 },
            { title: "Property Tax Due", body: "Property Tax for 2025-2026 is due.", type: NotificationType.BILL, isRead: true, offsetDays: 60 },

            // Status Updates
            { title: "Pothole Report Status", body: "Your report #12345 has been acknowledged.", type: NotificationType.STATUS_UPDATE, isRead: true, offsetDays: 15 },
            { title: "Passport Application Rejected", body: "Your previous application was rejected due to blurry documents.", type: NotificationType.STATUS_UPDATE, isRead: true, offsetDays: 200 },
            { title: "Aadhaar Update Successful", body: "Your mobile number update was successful.", type: NotificationType.STATUS_UPDATE, isRead: true, offsetDays: 100 },

            // Security/Alerts
            { title: "Security Alert", body: "Heavy rain expected. Please stay indoors.", type: NotificationType.SECURITY, isRead: true, offsetDays: 10 },
            { title: "Heatwave Warning", body: "Temperatures expected to cross 40°C. Stay hydrated.", type: NotificationType.SECURITY, isRead: true, offsetDays: 150 },
            { title: "Dengue Awareness", body: "Clean stagnant water to prevent mosquito breeding.", type: NotificationType.SECURITY, isRead: true, offsetDays: 90 },

            // Recent
            { title: "Electricity Bill Due Soon", body: "Your bill of ₹1250 is due in 3 days.", type: NotificationType.BILL, isRead: false, offsetDays: 1 },
            { title: "Passport Application Status", body: "Verification pending for your application.", type: NotificationType.STATUS_UPDATE, isRead: false, offsetDays: 2 },

            // Community
            { title: "Community Event", body: "Join us for the Chennai Cultural Fest!", type: NotificationType.OTHER, isRead: false, offsetDays: 0 },
            { title: "Volunteer Drive", body: "New drive 'Mega Tree Plantation' needs volunteers.", type: NotificationType.OTHER, isRead: true, offsetDays: 7 },
            { title: "Sports Day Registration", body: "Register for district sports meet.", type: NotificationType.OTHER, isRead: true, offsetDays: 45 },
            { title: "Yoga Workshop", body: "Free yoga workshop this Sunday.", type: NotificationType.OTHER, isRead: true, offsetDays: 30 }
        ];

        await prisma.notification.createMany({
            data: notificationsData.map(n => ({
                userId,
                title: n.title,
                body: n.body,
                type: n.type,
                isRead: n.isRead,
                createdAt: new Date(Date.now() - n.offsetDays * 86400000)
            }))
        });

        // 3. Issue Reports (Varied)
        await prisma.issueReport.deleteMany({ where: { userId } });
        // Older resolved issue
        await prisma.issueReport.create({
            data: {
                userId,
                description: "Garbage accumulating near park",
                location: "Gandhi Park, Adyar",
                type: IssueType.GARBAGE_DUMP,
                photo: "https://images.unsplash.com/photo-1530587191326-6f4be5525e93?auto=format&fit=crop&w=600&q=80",
                createdAt: new Date(Date.now() - 20 * 86400000)
            }
        });
        // Recent active issue
        await prisma.issueReport.create({
            data: {
                userId,
                description: "Streetlight flickering and dangerous",
                location: "1st Main Road, T. Nagar",
                type: IssueType.STREETLIGHT_OUTAGE,
                photo: "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80",
                createdAt: new Date(Date.now() - 2 * 86400000)
            }
        });
        // Pothole
        await prisma.issueReport.create({
            data: {
                userId,
                description: "Large pothole in middle of road",
                location: "Mount Road",
                type: IssueType.POTHOLE,
                photo: "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=600&q=80",
                createdAt: new Date(Date.now() - 5 * 86400000)
            }
        });
        // Water Leakage
        await prisma.issueReport.create({
            data: {
                userId,
                description: "Pipeline burst, heavy water wastage",
                location: "K.K. Nagar",
                type: IssueType.WATER_LEAKAGE,
                photo: "https://images.unsplash.com/photo-1583083527882-4bee9aba2eea?auto=format&fit=crop&w=600&q=80",
                createdAt: new Date(Date.now() - 10 * 86400000)
            }
        });
        // Illegal Parking
        await prisma.issueReport.create({
            data: {
                userId,
                description: "Van parked in no-parking zone blocking traffic",
                location: "Pondy Bazaar",
                type: IssueType.ILLEGAL_PARKING,
                photo: "https://images.unsplash.com/photo-1549448839-446757b34d7d?auto=format&fit=crop&w=600&q=80",
                createdAt: new Date(Date.now() - 1 * 86400000)
            }
        });

        // 4. SOS Alerts (Detailed history)
        await prisma.sOSAlert.deleteMany({ where: { userId } });
        await prisma.sOSAlert.create({
            data: {
                userId,
                status: SOSStatus.COMPLETED,
                videoUrl: "https://res.cloudinary.com/demo/video/upload/v1689127602/samples/sea-turtle.mp4",
                locations: {
                    createMany: {
                        data: [
                            { latitude: 13.0827, longitude: 80.2707, batteryLevel: 80, speed: 0, heading: 0, accuracy: 10, timestamp: new Date(Date.now() - 3600000) },
                            { latitude: 13.0830, longitude: 80.2710, batteryLevel: 79, speed: 5, heading: 90, accuracy: 8, timestamp: new Date(Date.now() - 3540000) }
                        ]
                    }
                },
                createdAt: new Date(Date.now() - 60 * 60000), // 1 hour ago
                endedAt: new Date(Date.now() - 30 * 60000)
            }
        });

        // 5. Medical Aid
        await prisma.medicalAid.deleteMany({ where: { userId } });
        await prisma.medicalAid.create({
            data: {
                userId,
                patientName: "Ramesh Kumar (Father)",
                age: 65,
                hospitalName: "Apollo Hospital",
                story: "Urgent bypass surgery required. Insurance covers only 50%.",
                amountNeeded: 200000,
                paymentDetails: "UPI: ramesh@okaxis",
                contactInfo: "9876543210",
                documents: [
                    "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", // Medical Report
                    "https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?auto=format&fit=crop&w=600&q=80" // Patient Photo
                ],
                status: RequestStatus.PENDING,
                createdAt: new Date(Date.now() - 2 * 86400000)
            }
        });

        // 6. Emergency Contacts
        await prisma.emergencyContact.deleteMany({ where: { userId } });
        await prisma.emergencyContact.createMany({
            data: [
                { userId, name: "Father", phoneNumber: "9876543210" },
                { userId, name: "Mother", phoneNumber: "9123456780" },
                { userId, name: "User Brother", phoneNumber: "9988776655" }
            ]
        });

        // 7. Service Requests (Aadhaar & Passport History)
        await prisma.serviceRequest.deleteMany({ where: { userId } });
        // Completed Aadhaar Enrollment
        await prisma.serviceRequest.create({
            data: {
                userId,
                serviceType: ServiceType.AADHAAR_ENROLLMENT,
                status: RequestStatus.COMPLETED,
                createdAt: new Date(Date.now() - 60 * 86400000), // 2 months ago
                updatedAt: new Date(Date.now() - 55 * 86400000),
                aadhaarEnrollment: {
                    create: {
                        fullName: "Test User 125",
                        dob: new Date("1990-01-01"),
                        address: "Original Address, Chennai"
                    }
                }
            }
        });
        // Pending Passport
        await prisma.serviceRequest.create({
            data: {
                userId,
                serviceType: ServiceType.PASSPORT_APPLICATION,
                status: RequestStatus.PENDING,
                createdAt: new Date(Date.now() - 3 * 86400000),
                passportApplication: {
                    create: {
                        type: PassportType.FRESH,
                        applicantName: "Test User 125",
                        dob: new Date("1990-01-01"),
                        placeOfBirth: "Chennai",
                        aadharNumber: "123456789125"
                    }
                }
            }
        });
        // Passport (Rejected History)
        await prisma.serviceRequest.create({
            data: {
                userId,
                serviceType: ServiceType.PASSPORT_APPLICATION,
                status: RequestStatus.REJECTED,
                createdAt: new Date(Date.now() - 200 * 86400000),
                passportApplication: {
                    create: {
                        type: PassportType.TATKAAL,
                        applicantName: "Test User 125",
                        dob: new Date("1990-01-01"),
                        placeOfBirth: "Chennai",
                        aadharNumber: "123456789125"
                    }
                }
            }
        });

        // 8. User Settings
        await prisma.userSettings.upsert({
            where: { userId },
            update: {
                pushNotifications: true,
                emailNotifications: true,
                language: "EN"
            },
            create: {
                userId,
                pushNotifications: true,
                emailNotifications: true,
                language: "EN"
            }
        });

        // 9. Certificates (Downloadable)
        await prisma.certificate.deleteMany({ where: { userId } });
        const dummyPdf = "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf";
        await prisma.certificate.createMany({
            data: [
                { userId, certificateType: CertificateType.AADHAAR_CARD, aadhaarNumber: "1234 5678 9125", pdfUrl: dummyPdf, issuedDate: new Date("2020-01-15") },
                { userId, certificateType: CertificateType.INCOME_CERTIFICATE, certificateNumber: "INC-2024-001", pdfUrl: dummyPdf, issuedDate: new Date("2024-01-10"), expiryDate: new Date("2025-01-10") },
                { userId, certificateType: CertificateType.BIRTH_CERTIFICATE, certificateNumber: "BC-1990-001", pdfUrl: dummyPdf, issuedDate: new Date("1990-01-20") },
                { userId, certificateType: CertificateType.DEATH_CERTIFICATE, certificateNumber: "DC-2022-098", pdfUrl: dummyPdf, issuedDate: new Date("2022-05-10") }
            ]
        });

        // 10. Bills (History - 12 Months)
        await prisma.bill.deleteMany({ where: { userId } });
        const billData: any[] = [];

        // Electricity & Water: 12 months history
        for (let i = 0; i < 12; i++) {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            const monthName = date.toLocaleString('default', { month: 'long', year: 'numeric' });

            // Electricity
            billData.push({
                userId,
                billType: BillType.ELECTRICITY,
                consumerNumber: "EB-12345",
                amount: 800 + Math.floor(Math.random() * 500),
                dueDate: new Date(date.getFullYear(), date.getMonth() + 1, 5), // Due 5th of next month
                billMonth: monthName,
                pdfUrl: dummyPdf,
                isPaid: i > 0 // Current month unpaid, rest paid
            });

            // Water
            billData.push({
                userId,
                billType: BillType.WATER,
                consumerNumber: "WAT-67890",
                amount: 450.00,
                dueDate: new Date(date.getFullYear(), date.getMonth() + 1, 10),
                billMonth: monthName,
                pdfUrl: dummyPdf,
                isPaid: i > 0
            });
        }

        // Property Tax: 2 years
        billData.push({
            userId, billType: BillType.PROPERTY_TAX, propertyId: "PROP-998877", amount: 5000.00,
            dueDate: new Date(Date.now() - 60 * 86400000), billMonth: "2025-2026", pdfUrl: dummyPdf, isPaid: false // Overdue
        });
        billData.push({
            userId, billType: BillType.PROPERTY_TAX, propertyId: "PROP-998877", amount: 4800.00,
            dueDate: new Date(Date.now() - 425 * 86400000), billMonth: "2024-2025", pdfUrl: dummyPdf, isPaid: true
        });

        await prisma.bill.createMany({ data: billData });

        // 11. Volunteers & Events (Varied)
        // Ensure drives exists
        const drives = [
            { title: "Mega Tree Plantation", description: "Planting trees across the city.", date: new Date(Date.now() + 10 * 86400000), loc: "City Park" },
            { title: "Beach Cleanup", description: "Cleaning Marina Beach.", date: new Date(Date.now() - 30 * 86400000), loc: "Marina Beach" } // Past
        ];

        for (const d of drives) {
            let drive = await prisma.volunteerDrive.findFirst({ where: { title: d.title } });
            if (!drive) {
                drive = await prisma.volunteerDrive.create({
                    data: { title: d.title, description: d.description, eventDate: d.date, startTime: "07:00 AM", endTime: "11:00 AM", location: d.loc, maxVolunteers: 100 }
                });
            }
            await prisma.volunteerRegistration.deleteMany({ where: { userId, driveId: drive.id } }); // Clear specific
            await prisma.volunteerRegistration.create({
                data: { driveId: drive.id, userId, status: d.date < new Date() ? RequestStatus.COMPLETED : RequestStatus.APPROVED }
            });
        }

        // Ensure events exist
        const events = [
            { title: "Chennai Cultural Fest", cat: EventCategory.CULTURAL, date: new Date(Date.now() + 20 * 86400000).toISOString(), loc: "Trade Center" },
            { title: "District Sports Meet", cat: EventCategory.SPORTS, date: new Date(Date.now() - 15 * 86400000).toISOString(), loc: "Nehru Stadium" }, // Past
            { title: "Government Scheme Camp", cat: EventCategory.GOVERNMENT, date: new Date(Date.now() + 5 * 86400000).toISOString(), loc: "Local School" }
        ];

        for (const e of events) {
            let event = await prisma.localEvent.findFirst({ where: { title: e.title } });
            if (!event) {
                event = await prisma.localEvent.create({
                    data: { title: e.title, category: e.cat, eventDate: e.date, location: e.loc, maxAttendees: 1000 }
                });
            }
            await prisma.eventRegistration.deleteMany({ where: { userId, eventId: event.id } }); // Clear specific
            await prisma.eventRegistration.create({
                data: { eventId: event.id, userId, status: new Date(e.date) < new Date() ? RequestStatus.COMPLETED : RequestStatus.APPROVED }
            });
        }

        res.json({ message: `Successfully seeded comprehensive test data for User ID ${userId} with full file support.` });

    } catch (error: any) {
        console.error("Seed Data Error:", error);
        res.status(500).json({ message: "Failed to seed data", error: error.message });
    }
};

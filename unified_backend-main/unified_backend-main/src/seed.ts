/**
 * seed.ts
 * Populates the database with initial data for community centers, parking lots,
 * local events, and volunteer drives so the frontend has data to display.
 *
 * Run: npx ts-node src/seed.ts
 */
import path from "path";
import dotenv from "dotenv";
dotenv.config({ path: path.join(__dirname, "../.env") });

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log("🌱 Starting seed...");

    // ── Community Centers ────────────────────────────────────
    const existingCenters = await prisma.communityCenter.count();
    if (existingCenters === 0) {
        await prisma.communityCenter.createMany({
            data: [
                { name: "Sector 12 Community Hall", description: "Multi-purpose hall in the heart of Sector 12", capacity: 200, pricePerDay: 5000 },
                { name: "Green Valley Community Center", description: "Eco-friendly event space with garden area", capacity: 150, pricePerDay: 3500 },
                { name: "Unity Hall", description: "Premium venue for large gatherings and weddings", capacity: 300, pricePerDay: 8000 },
                { name: "T-Nagar Civic Hall", description: "Centrally located civic facility", capacity: 250, pricePerDay: 6000 },
            ],
        });
        console.log("✅ Community centers seeded.");
    } else {
        console.log("⏭️  Community centers already exist, skipping.");
    }

    // ── Parking Lots ─────────────────────────────────────────
    const existingLots = await prisma.parkingLot.count();
    if (existingLots === 0) {
        await prisma.parkingLot.createMany({
            data: [
                { name: "Koyambedu CMBT Parking", address: "Koyambedu Bus Terminus, Chennai", latitude: 13.069, longitude: 80.194, pricePerHour: 20, totalSlots: 100, availableSlots: 42 },
                { name: "Phoenix Market City Lot B", address: "Velachery, Chennai", latitude: 12.978, longitude: 80.220, pricePerHour: 50, totalSlots: 500, availableSlots: 5 },
                { name: "Marina Beach South Lot", address: "Triplicane High Road, Chennai", latitude: 13.057, longitude: 80.277, pricePerHour: 10, totalSlots: 200, availableSlots: 12 },
                { name: "T-Nagar Smart Parking", address: "T. Nagar, Chennai", latitude: 13.042, longitude: 80.234, pricePerHour: 30, totalSlots: 20, availableSlots: 1 },
            ],
        });
        console.log("✅ Parking lots seeded.");
    } else {
        console.log("⏭️  Parking lots already exist, skipping.");
    }

    // ── Local Events ─────────────────────────────────────────
    const existingEvents = await prisma.localEvent.count();
    if (existingEvents === 0) {
        await prisma.localEvent.createMany({
            data: [
                { title: "City Marathon 2025", description: "Annual city marathon open to all fitness levels.", category: "SPORTS", eventDate: "2025-12-15", location: "City Stadium, Chennai", maxAttendees: 500 },
                { title: "Annual Handicrafts Fair", description: "Celebrating local artisans and craftspeople.", category: "CULTURAL", eventDate: "2025-12-18", location: "Exhibition Grounds, Nandanam", maxAttendees: 1000 },
                { title: "Digital Literacy Workshop", description: "Learn essential digital skills for modern governance.", category: "WORKSHOPS", eventDate: "2025-12-20", location: "Community Hall, Anna Nagar", maxAttendees: 50 },
                { title: "Republic Day Parade Planning", description: "Community meeting to plan the district Republic Day celebrations.", category: "GOVERNMENT", eventDate: "2025-12-28", location: "Town Hall, Ripon Building", maxAttendees: 200 },
            ],
        });
        console.log("✅ Local events seeded.");
    } else {
        console.log("⏭️  Local events already exist, skipping.");
    }

    // ── Volunteer Drives ─────────────────────────────────────
    const existingDrives = await prisma.volunteerDrive.count();
    if (existingDrives === 0) {
        await prisma.volunteerDrive.createMany({
            data: [
                { title: "Tree Plantation Drive", description: "Join us in planting 500 new saplings at the city park to improve our green cover.", eventDate: new Date("2025-12-25"), startTime: "9:00 AM", endTime: "1:00 PM", location: "Semmozhi Poonga, Chennai", maxVolunteers: 100 },
                { title: "Community Cleaning Drive", description: "A cleanliness drive to beautify our neighborhood streets and public spaces.", eventDate: new Date("2026-01-01"), startTime: "8:00 AM", endTime: "11:00 AM", location: "T-Nagar, Chennai", maxVolunteers: 200 },
                { title: "Animal Shelter Help", description: "Spend time with animals, assist with feeding, and help maintain the local animal shelter.", eventDate: new Date("2025-12-28"), startTime: "10:00 AM", endTime: "4:00 PM", location: "Blue Cross Animal Shelter, Chennai", maxVolunteers: 30 },
            ],
        });
        console.log("✅ Volunteer drives seeded.");
    } else {
        console.log("⏭️  Volunteer drives already exist, skipping.");
    }

    // ── Property Tax Records ──────────────────────────────────
    const existingTax = await prisma.propertyTax.count();
    if (existingTax === 0) {
        const prop = await prisma.propertyTax.create({
            data: {
                propertyCode: "CHN-Z10-00123",
                ownerName: "Mohamed Mubasshir",
                address: "12, CM Office Road, Koyambedu, Chennai - 600107",
                zoneCode: "Z10",
                zoneName: "Zone 10 (Kodambakkam)",
            },
        });
        await prisma.propertyTaxBill.create({
            data: {
                financialYear: "2024-25",
                amount: 4250,
                status: "PENDING",
                propertyId: prop.id,
            },
        });
        console.log("✅ Property tax record seeded (propertyCode: CHN-Z10-00123).");
    } else {
        console.log("⏭️  Property tax records already exist, skipping.");
    }

    console.log("\n🎉 Seed complete!");
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());

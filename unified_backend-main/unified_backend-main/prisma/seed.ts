import { prisma } from "../src/lib/prisma";
import bcrypt from "bcrypt";

async function main() {
    // Seed Help Content
    await prisma.appContent.upsert({
        where: { key: "help" },
        update: {},
        create: {
            key: "help",
            title: "Help & Support",
            content: {
                contacts: [
                    {
                        name: "Mohamed Mubasshir M",
                        role: "Ideator and Developer",
                        phone: "9361855808",
                    },
                    {
                        name: "Mohamed Hisham M",
                        role: "Managing People Voice",
                        phone: "8637644352",
                    },
                ],
                address:
                    "UNIFIED'S HOUSE – Near Masjid E Muhammad, backside CM Office, Koyambedu, Chennai.",
            },
        },
    });

    // Seed About Content
    await prisma.appContent.upsert({
        where: { key: "about" },
        update: {},
        create: {
            key: "about",
            title: "About UNIFIED",
            content: {
                description:
                    "UNIFIED is a revolutionary smart city and citizen-connect platform designed for India. Our mission is to bridge the gap between citizens and governance, creating a more responsive, efficient, and engaged community.",
                features: [
                    {
                        title: "Seamless Issue Reporting",
                        description:
                            "Instantly report civic issues like potholes, garbage dumps, or broken streetlights with photos and geotags. Track the status of your reports from submission to resolution.",
                    },
                    {
                        title: "Centralized City Services",
                        description:
                            "Access a wide array of government services, pay utility bills, apply for certificates, and find information on official schemes, all from a single, easy-to-use interface.",
                    },
                    {
                        title: "Advanced SOS & Safety",
                        description:
                            "Your safety is our priority. Activate SOS alerts by holding a button or simply shaking your phone. Your location and a live video are shared with emergency services and trusted contacts.",
                    },
                    {
                        title: "Interactive City Map",
                        description:
                            "Visualize your city like never before. See a live map of reported issues, find nearby public facilities, check 'Digital Twin' heatmaps for issue hotspots, and navigate with ease.",
                    },
                    {
                        title: "Community Engagement",
                        description:
                            "Participate in local events, volunteer for community drives, and support urgent medical needs through our donation platform. Together, we can build a better city.",
                    },
                ],
            },
        },
    });

    // Seed default official users
    // The official password comes from the environment so it is never in the repo.
    const officialPassword = process.env.OFFICIAL_PASSWORD;
    if (!officialPassword || officialPassword.length < 8) {
        throw new Error("Set OFFICIAL_PASSWORD (min 8 characters) before running the seed.");
    }
    const hashedOfficialPassword = await bcrypt.hash(officialPassword, 10);
    
    await prisma.user.upsert({
        where: { mobile_number: "9999988888" },
        update: {},
        create: {
            full_name: "MUBASSHIR",
            email: "mubasshir.mohamed@gov.in",
            mobile_number: "9999988888",
            aadhar_number: "123456781234",
            password: hashedOfficialPassword,
            role: "ADMIN",
            district: "Chennai",
            state: "Tamil Nadu",
        },
    });

    await prisma.user.upsert({
        where: { mobile_number: "9999988889" },
        update: {},
        create: {
            full_name: "HISHAM",
            email: "hisham.mohamed@gov.in",
            mobile_number: "9999988889",
            aadhar_number: "123456781235",
            password: hashedOfficialPassword,
            role: "ADMIN",
            district: "Chennai",
            state: "Tamil Nadu",
        },
    });

    console.log("Seeding completed.");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

/**
 * Creates the state admin login and demo government logins (minister, MLA, village officer, water officer) so the routing can be seen.
 * Run once after the first deploy:  OFFICIAL_PASSWORD='something-strong' npx tsx scripts/seed-officials.ts
 * Real accounts are created by the state admin with POST /api/users/officials.
 */
import "dotenv/config";
import bcrypt from "bcrypt";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const pw = process.env.OFFICIAL_PASSWORD;
if (!pw || pw.length < 8) { console.error("Set OFFICIAL_PASSWORD (8+ characters)."); process.exit(1); }

const base = { state: "Tamil Nadu", district: "Chennai" };
const people = [
  { role: "ADMIN", full_name: "State Administrator", email: "admin@unified.gov", designation: "State Administrator", govLevel: "STATE" },
  { role: "MINISTER", full_name: "Minister of Public Works", email: "minister.works@unified.gov", designation: "Minister, Public Works", department: "public-works", govLevel: "STATE" },
  { role: "MLA", full_name: "MLA, Mylapore", email: "mla.mylapore@unified.gov", designation: "MLA, Mylapore", constituency: "Mylapore", govLevel: "TALUK" },
  { role: "OFFICER", full_name: "VAO, Adyar", email: "vao.adyar@unified.gov", designation: "Village Administrative Officer", department: "public-works", govLevel: "VILLAGE", village: "Adyar" },
  { role: "OFFICER", full_name: "District Water Officer", email: "water.chennai@unified.gov", designation: "District Water Officer", department: "water", govLevel: "DISTRICT" },
] as const;

(async () => {
  const password = await bcrypt.hash(pw, 10);
  for (const [i, p] of people.entries()) {
    await prisma.user.upsert({
      where: { email: p.email },
      update: {},
      create: { ...base, ...(p as any), password, mobile_number: `gov-seed-${i + 1}`, aadhar_number: `GOV-SEED-${i + 1}` },
    });
    console.log("ready:", p.email);
  }
  await prisma.$disconnect();
})();

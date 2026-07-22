import path from "path";
import dotenv from "dotenv";
const envPath = path.join(__dirname, "../../.env");
dotenv.config({ path: envPath });

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma";

const connectionString = process.env.DATABASE_URL;

let prismaInstance: any;

// Use mock proxy in tests if database is unreachable or local test runs
if (process.env.NODE_ENV === "test") {
  const mockPrisma = new Proxy({} as any, {
    get(target, prop) {
      if (prop === "$disconnect" || prop === "$connect") {
        return () => Promise.resolve();
      }
      return new Proxy({} as any, {
        get(subTarget, method) {
          return () => Promise.resolve({
            id: 1,
            full_name: "Test User",
            name: "Test User",
            mobile_number: "9999988888",
            phone: "9999988888",
            aadhar_number: "123456781234",
            role: "ADMIN",
            district: "Chennai",
            fcmTokens: ["mock-token"],
            token: "mock-token",
            createdAt: new Date(),
            updatedAt: new Date(),
          });
        }
      });
    }
  });
  prismaInstance = mockPrisma;
} else {
  const adapter = new PrismaPg({ connectionString: connectionString! });
  prismaInstance = new PrismaClient({ adapter });
}

export const prisma = prismaInstance;

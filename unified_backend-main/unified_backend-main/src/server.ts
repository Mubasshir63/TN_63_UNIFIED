import "dotenv/config";
import express, { Request, Response, NextFunction } from "express";
import userRoutes from "./routes/userRoutes.ts"; // Adjust the path as necessary
import issueRoutes from "./routes/issueRoutes.ts";
import sosRoutes from "./routes/sosRoutes.ts";
import medicalAidRoutes from "./routes/medicalAidRoutes.ts";
import emergencyContactRoutes from "./routes/emergencyContactRoutes.ts";
import contentRoutes from "./routes/contentRoutes.ts";
import settingsRoutes from "./routes/settingsRoutes.ts";
import aadhaarRoutes from "./routes/aadhaarRoutes.ts";
import passportRoutes from "./routes/passportRoutes.ts";
import serviceRequestRoutes from "./routes/serviceRequestRoutes.ts";
import certificateRoutes from "./routes/certificateRoutes.ts";
import billRoutes from "./routes/billRoutes.ts";
import volunteerRoutes from "./routes/volunteerRoutes.ts";
import notificationRoutes from "./routes/notificationRoutes.ts";
import eventRoutes from "./routes/eventRoutes.ts";
import testDataRoutes from "./routes/testDataRoutes.ts";
import landRecordRoutes from "./routes/landRecordRoutes.ts"
import wasteRoutes from "./routes/wasteRoutes.ts";
import communitycentersRoutes from "./routes/communityCenterRoutes.ts";
import communitycenterbookingsRoutes from "./routes/communityCenterBookingRoutes.ts";
import communitycenterpaymentRoutes from "./routes/communityCenterPaymentRoutes.ts";
import propertyTaxRoutes from "./routes/propertyTaxRoutes.ts";
import propertyTaxBillRoutes from "./routes/propertyTaxBillRoutes.ts";
import propertyTaxPaymentRoutes from "./routes/propertyTaxPaymentRoutes.ts";
import parkingLotRoutes from "./routes/parkingLotRoutes.ts";
import parkingSlotRoutes from "./routes/parkingSlotRoutes.ts";
import parkingBookingRoutes from "./routes/parkingBookingRoutes.ts";
// === TAMIL NADU GOVERNMENT EXPANSION ROUTES ===
import tnMinistryRoutes from "./routes/tn/ministryRoutes.ts";
import tnAgricultureRoutes from "./routes/tn/agricultureRoutes.ts";

if (process.env.NODE_ENV !== "test") {
  import("./workers/notificationWorker.ts");
}

import { requestLogger } from "./middleware/logger";

export const app = express();

// Hand-rolled CORS — supports localhost (dev) + production origins via ALLOWED_ORIGINS env var
app.use((req: Request, res: Response, next: NextFunction) => {
  // capacitor://localhost and https://localhost are the origins of the Android app
  const defaultOrigins = ['http://localhost:3000', 'http://127.0.0.1:3000', 'https://localhost', 'http://localhost', 'capacitor://localhost'];
  const extraOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map((o) => o.trim())
    : [];
  const allowedOrigins = [...defaultOrigins, ...extraOrigins];

  const origin = req.headers.origin as string | undefined;
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }
  next();
});

app.use(express.json());
app.use(requestLogger);
app.use(express.urlencoded({ extended: true }));
// app.use(bodyParser.json());

app.use("/api/users", userRoutes);
app.use("/api/issues", issueRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/sos", sosRoutes);
app.use("/api/medical-aid", medicalAidRoutes);
app.use("/api/emergency-contacts", emergencyContactRoutes);
app.use("/api/content", contentRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/aadhaar", aadhaarRoutes);
app.use("/api/passport", passportRoutes);
app.use("/api/service-requests", serviceRequestRoutes);
app.use("/api/certificates", certificateRoutes);
app.use("/api/bills", billRoutes);
app.use("/api/volunteers", volunteerRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/test-data", testDataRoutes);
app.use("/api/land-records", landRecordRoutes)
app.use("/api/waste-tracker", wasteRoutes)
app.use("/api/community-centers", communitycentersRoutes)
app.use("/api/community-center-bookings", communitycenterbookingsRoutes)
app.use("/api/community-center-payments", communitycenterpaymentRoutes);
app.use("/api/property-tax/bills", propertyTaxBillRoutes);
app.use("/api/property-tax/payments", propertyTaxPaymentRoutes);
app.use("/api/property-tax", propertyTaxRoutes);
app.use("/api/parking-lots", parkingLotRoutes);
app.use("/api/parking-slots", parkingSlotRoutes);
app.use("/api/parking-bookings", parkingBookingRoutes);
// === TAMIL NADU GOVERNMENT EXPANSION ===
app.use("/api/tn", tnMinistryRoutes);
app.use("/api/tn/agriculture", tnAgricultureRoutes);


app.get("/", (_req, res) => {
  res.send("System Online ! ");
});

const PORT = process.env.PORT || 3000;

if (process.env.NODE_ENV !== "test") {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN', 'OWNER');

CREATE TYPE "IssueType" AS ENUM ('POTHOLE', 'GARBAGE_DUMP', 'STREETLIGHT_OUTAGE', 'WATER_LEAKAGE', 'ILLEGAL_PARKING', 'TRAFFIC_SIGNAL_ISSUE', 'TRANSPORT_ISSUE', 'NOISE_POLLUTION', 'OTHER');

CREATE TYPE "Language" AS ENUM ('EN', 'HI', 'TA', 'ML');

CREATE TYPE "RequestStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'COMPLETED');

CREATE TYPE "IssueStatus" AS ENUM ('SUBMITTED', 'UNDER_REVIEW', 'IN_PROGRESS', 'RESOLVED', 'REJECTED');

CREATE TYPE "IssuePriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');

CREATE TYPE "SOSStatus" AS ENUM ('ACTIVE', 'ACKNOWLEDGED', 'COMPLETED');

CREATE TYPE "CertificateType" AS ENUM ('AADHAAR_CARD', 'BIRTH_CERTIFICATE', 'DEATH_CERTIFICATE', 'INCOME_CERTIFICATE');

CREATE TYPE "BillType" AS ENUM ('ELECTRICITY', 'WATER', 'PROPERTY_TAX');

CREATE TYPE "EventCategory" AS ENUM ('CULTURAL', 'WORKSHOPS', 'SPORTS', 'GOVERNMENT');

CREATE TYPE "ServiceType" AS ENUM ('AADHAAR_ENROLLMENT', 'PASSPORT_APPLICATION');

CREATE TYPE "PassportType" AS ENUM ('FRESH', 'REISSUE', 'TATKAAL');

CREATE TYPE "NotificationType" AS ENUM ('BILL', 'STATUS_UPDATE', 'SECURITY', 'OTHER');

CREATE TYPE "AnnouncementScope" AS ENUM ('NATIONAL', 'STATE', 'DISTRICT');

CREATE TYPE "CollectionStatus" AS ENUM ('onRoute', 'collected', 'delayed', 'missed');

CREATE TYPE "BookingStatus" AS ENUM ('PENDING', 'CONFIRMED', 'CANCELLED');

CREATE TYPE "PaymentStatus" AS ENUM ('CREATED', 'PAID', 'FAILED', 'REFUNDED');

CREATE TYPE "BillStatus" AS ENUM ('PENDING', 'PAID');

CREATE TYPE "ParkingSlotStatus" AS ENUM ('AVAILABLE', 'RESERVED', 'OCCUPIED', 'MAINTENANCE');

CREATE TYPE "ParkingBookingStatus" AS ENUM ('ACTIVE', 'COMPLETED', 'CANCELLED', 'EXPIRED');

CREATE TYPE "UserRole" AS ENUM ('CITIZEN', 'MINISTRY_OFFICIAL', 'ADMIN', 'SUPER_ADMIN');

CREATE TYPE "SchemeStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'UPCOMING');

CREATE TYPE "ApplicationStatus" AS ENUM ('PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'COMPLETED');

CREATE TYPE "IrrigationType" AS ENUM ('CANAL', 'BOREWELL', 'RAINFED', 'TANK');

CREATE TABLE "User" (
  "id" SERIAL NOT NULL,
  "full_name" TEXT NOT NULL,
  "mobile_number" TEXT NOT NULL,
  "aadhar_number" TEXT NOT NULL,
  "email" TEXT,
  "password" TEXT NOT NULL,
  "role" "Role" NOT NULL DEFAULT 'USER',
  "district" TEXT,
  "state" TEXT,
  "fcmTokens" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "profilePicture" TEXT,
  "voiceEnrolled" BOOLEAN NOT NULL DEFAULT false,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("id")
);

CREATE TABLE "UserSettings" (
  "id" SERIAL NOT NULL,
  "userId" INTEGER NOT NULL,
  "pushNotifications" BOOLEAN NOT NULL DEFAULT true,
  "emailNotifications" BOOLEAN NOT NULL DEFAULT true,
  "language" "Language" NOT NULL DEFAULT 'EN',
  PRIMARY KEY ("id")
);

CREATE TABLE "MedicalAid" (
  "id" SERIAL NOT NULL,
  "userId" INTEGER NOT NULL,
  "patientName" TEXT NOT NULL,
  "age" INTEGER NOT NULL,
  "hospitalName" TEXT NOT NULL,
  "story" TEXT NOT NULL,
  "amountNeeded" DOUBLE PRECISION NOT NULL,
  "paymentDetails" TEXT NOT NULL,
  "contactInfo" TEXT NOT NULL,
  "documents" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "status" "RequestStatus" NOT NULL DEFAULT 'PENDING',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  PRIMARY KEY ("id")
);

CREATE TABLE "EmergencyContact" (
  "id" SERIAL NOT NULL,
  "userId" INTEGER NOT NULL,
  "name" TEXT NOT NULL,
  "phoneNumber" TEXT NOT NULL,
  PRIMARY KEY ("id")
);

CREATE TABLE "AppContent" (
  "key" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "content" JSONB NOT NULL,
  "lastUpdated" TIMESTAMP(3) NOT NULL,
  PRIMARY KEY ("key")
);

CREATE TABLE "IssueReport" (
  "id" SERIAL NOT NULL,
  "title" TEXT NOT NULL DEFAULT '',
  "category" TEXT NOT NULL DEFAULT 'Other',
  "description" TEXT NOT NULL,
  "location" TEXT NOT NULL,
  "type" "IssueType" NOT NULL,
  "status" "IssueStatus" NOT NULL DEFAULT 'SUBMITTED',
  "priority" "IssuePriority" NOT NULL DEFAULT 'MEDIUM',
  "latitude" DOUBLE PRECISION,
  "longitude" DOUBLE PRECISION,
  "photo" TEXT,
  "video" TEXT,
  "userId" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  PRIMARY KEY ("id")
);

CREATE TABLE "IssueUpdate" (
  "id" SERIAL NOT NULL,
  "issueId" INTEGER NOT NULL,
  "message" TEXT NOT NULL,
  "by" TEXT NOT NULL,
  "status" "IssueStatus",
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("id")
);

CREATE TABLE "SOSAlert" (
  "id" SERIAL NOT NULL,
  "userId" INTEGER NOT NULL,
  "status" "SOSStatus" NOT NULL DEFAULT 'ACTIVE',
  "videoUrl" TEXT,
  "deviceInfo" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "endedAt" TIMESTAMP(3),
  "acknowledgedAt" TIMESTAMP(3),
  "acknowledgedBy" TEXT,
  PRIMARY KEY ("id")
);

CREATE TABLE "SOSLocation" (
  "id" SERIAL NOT NULL,
  "sosAlertId" INTEGER NOT NULL,
  "latitude" DOUBLE PRECISION NOT NULL,
  "longitude" DOUBLE PRECISION NOT NULL,
  "accuracy" DOUBLE PRECISION,
  "speed" DOUBLE PRECISION,
  "heading" DOUBLE PRECISION,
  "batteryLevel" INTEGER,
  "networkType" TEXT,
  "signalStrength" INTEGER,
  "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("id")
);

CREATE TABLE "ServiceRequest" (
  "id" TEXT NOT NULL,
  "userId" INTEGER NOT NULL,
  "serviceType" "ServiceType" NOT NULL,
  "status" "RequestStatus" NOT NULL DEFAULT 'PENDING',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  PRIMARY KEY ("id")
);

CREATE TABLE "AadhaarEnrollment" (
  "id" SERIAL NOT NULL,
  "serviceRequestId" TEXT NOT NULL,
  "fullName" TEXT NOT NULL,
  "dob" TIMESTAMP(3) NOT NULL,
  "address" TEXT NOT NULL,
  PRIMARY KEY ("id")
);

CREATE TABLE "PassportApplication" (
  "id" SERIAL NOT NULL,
  "serviceRequestId" TEXT NOT NULL,
  "type" "PassportType" NOT NULL DEFAULT 'FRESH',
  "applicantName" TEXT NOT NULL,
  "dob" TIMESTAMP(3) NOT NULL,
  "placeOfBirth" TEXT NOT NULL,
  "aadharNumber" TEXT NOT NULL,
  PRIMARY KEY ("id")
);

CREATE TABLE "Certificate" (
  "id" SERIAL NOT NULL,
  "certificateType" "CertificateType" NOT NULL,
  "certificateNumber" TEXT,
  "aadhaarNumber" TEXT,
  "userId" INTEGER NOT NULL,
  "pdfUrl" TEXT NOT NULL,
  "issuedDate" TIMESTAMP(3),
  "expiryDate" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("id")
);

CREATE TABLE "Bill" (
  "id" SERIAL NOT NULL,
  "billType" "BillType" NOT NULL,
  "consumerNumber" TEXT,
  "propertyId" TEXT,
  "userId" INTEGER NOT NULL,
  "amount" DOUBLE PRECISION,
  "dueDate" TIMESTAMP(3),
  "billMonth" TEXT,
  "pdfUrl" TEXT NOT NULL,
  "isPaid" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("id")
);

CREATE TABLE "VolunteerDrive" (
  "id" SERIAL NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT,
  "eventDate" TIMESTAMP(3) NOT NULL,
  "startTime" TEXT NOT NULL,
  "endTime" TEXT NOT NULL,
  "location" TEXT,
  "maxVolunteers" INTEGER,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  PRIMARY KEY ("id")
);

CREATE TABLE "VolunteerRegistration" (
  "id" SERIAL NOT NULL,
  "driveId" INTEGER NOT NULL,
  "userId" INTEGER NOT NULL,
  "status" "RequestStatus" NOT NULL DEFAULT 'PENDING',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("id")
);

CREATE TABLE "LocalEvent" (
  "id" SERIAL NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT,
  "category" "EventCategory" NOT NULL,
  "eventDate" TEXT NOT NULL,
  "location" TEXT NOT NULL,
  "maxAttendees" INTEGER,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  PRIMARY KEY ("id")
);

CREATE TABLE "EventRegistration" (
  "id" SERIAL NOT NULL,
  "eventId" INTEGER NOT NULL,
  "userId" INTEGER NOT NULL,
  "status" "RequestStatus" NOT NULL DEFAULT 'PENDING',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("id")
);

CREATE TABLE "Notification" (
  "id" SERIAL NOT NULL,
  "userId" INTEGER NOT NULL,
  "title" TEXT NOT NULL,
  "body" TEXT NOT NULL,
  "type" "NotificationType" NOT NULL DEFAULT 'OTHER',
  "isRead" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("id")
);

CREATE TABLE "Announcement" (
  "id" SERIAL NOT NULL,
  "title" TEXT NOT NULL,
  "body" TEXT NOT NULL,
  "scope" "AnnouncementScope" NOT NULL,
  "targetLocation" TEXT,
  "source" TEXT NOT NULL,
  "status" TEXT NOT NULL,
  "imageUrl" TEXT,
  "sendNotification" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("id")
);

CREATE TABLE "LandRecord" (
  "id" SERIAL NOT NULL,
  "surveyNumber" TEXT NOT NULL,
  "pattaNumber" INTEGER NOT NULL,
  "landExtent" DOUBLE PRECISION NOT NULL,
  "landClassification" TEXT NOT NULL,
  "isAuthenticated" BOOLEAN NOT NULL DEFAULT false,
  "userId" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  PRIMARY KEY ("id")
);

CREATE TABLE "WasteTracker" (
  "id" TEXT NOT NULL,
  "userId" INTEGER NOT NULL,
  "nextCollectionDay" TEXT NOT NULL,
  "startTime" TEXT NOT NULL,
  "endTime" TEXT NOT NULL,
  "status" "CollectionStatus" NOT NULL DEFAULT 'onRoute',
  "lastUpdated" TIMESTAMP(3) NOT NULL,
  PRIMARY KEY ("id")
);

CREATE TABLE "WasteMissedReport" (
  "id" TEXT NOT NULL,
  "wasteTrackerId" TEXT NOT NULL,
  "userId" INTEGER NOT NULL,
  "reason" TEXT,
  "reportedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("id")
);

CREATE TABLE "CommunityCenter" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "capacity" INTEGER NOT NULL,
  "pricePerDay" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  PRIMARY KEY ("id")
);

CREATE TABLE "CommunityCenterBooking" (
  "id" TEXT NOT NULL,
  "userId" INTEGER NOT NULL,
  "communityCenterId" TEXT NOT NULL,
  "startDate" TIMESTAMP(3) NOT NULL,
  "endDate" TIMESTAMP(3) NOT NULL,
  "totalAmount" INTEGER NOT NULL,
  "status" "BookingStatus" NOT NULL DEFAULT 'PENDING',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  PRIMARY KEY ("id")
);

CREATE TABLE "CommunityCenterPayment" (
  "id" TEXT NOT NULL,
  "bookingId" TEXT NOT NULL,
  "userId" INTEGER NOT NULL,
  "amount" INTEGER NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'INR',
  "razorpayOrderId" TEXT NOT NULL,
  "razorpayPaymentId" TEXT,
  "razorpaySignature" TEXT,
  "status" "PaymentStatus" NOT NULL DEFAULT 'CREATED',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  PRIMARY KEY ("id")
);

CREATE TABLE "PropertyTax" (
  "id" SERIAL NOT NULL,
  "propertyCode" TEXT NOT NULL,
  "ownerName" TEXT NOT NULL,
  "address" TEXT NOT NULL,
  "zoneCode" TEXT NOT NULL,
  "zoneName" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  PRIMARY KEY ("id")
);

CREATE TABLE "PropertyTaxBill" (
  "id" SERIAL NOT NULL,
  "financialYear" TEXT NOT NULL,
  "amount" INTEGER NOT NULL,
  "status" "BillStatus" NOT NULL DEFAULT 'PENDING',
  "propertyId" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("id")
);

CREATE TABLE "PropertyTaxPayment" (
  "id" SERIAL NOT NULL,
  "billId" INTEGER NOT NULL,
  "amount" INTEGER NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'INR',
  "razorpayOrderId" TEXT NOT NULL,
  "razorpayPaymentId" TEXT,
  "razorpaySignature" TEXT,
  "status" "PaymentStatus" NOT NULL DEFAULT 'CREATED',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "paidAt" TIMESTAMP(3),
  PRIMARY KEY ("id")
);

CREATE TABLE "ParkingLot" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "address" TEXT NOT NULL,
  "latitude" DOUBLE PRECISION NOT NULL,
  "longitude" DOUBLE PRECISION NOT NULL,
  "distanceKm" DOUBLE PRECISION,
  "pricePerHour" INTEGER NOT NULL,
  "totalSlots" INTEGER NOT NULL,
  "availableSlots" INTEGER NOT NULL,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  PRIMARY KEY ("id")
);

CREATE TABLE "ParkingSlot" (
  "id" TEXT NOT NULL,
  "lotId" TEXT NOT NULL,
  "slotNumber" TEXT NOT NULL,
  "status" "ParkingSlotStatus" NOT NULL DEFAULT 'AVAILABLE',
  PRIMARY KEY ("id")
);

CREATE TABLE "ParkingBooking" (
  "id" TEXT NOT NULL,
  "userId" INTEGER NOT NULL,
  "slotId" TEXT NOT NULL,
  "lotId" TEXT NOT NULL,
  "startTime" TIMESTAMP(3) NOT NULL,
  "endTime" TIMESTAMP(3),
  "amount" INTEGER NOT NULL,
  "status" "ParkingBookingStatus" NOT NULL DEFAULT 'ACTIVE',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("id")
);

CREATE TABLE "Ministry" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "nameTa" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "icon" TEXT NOT NULL,
  "color" TEXT NOT NULL,
  "minister" TEXT,
  "contactEmail" TEXT,
  "contactPhone" TEXT,
  "website" TEXT,
  "activeSchemesCount" INTEGER NOT NULL DEFAULT 0,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  PRIMARY KEY ("id")
);

CREATE TABLE "Scheme" (
  "id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "titleTa" TEXT,
  "ministryId" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "eligibility" TEXT NOT NULL,
  "benefits" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "applicationDeadline" TIMESTAMP(3),
  "totalBeneficiaries" INTEGER,
  "amountPerBeneficiary" DOUBLE PRECISION,
  "documents" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "status" "SchemeStatus" NOT NULL DEFAULT 'ACTIVE',
  "category" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  PRIMARY KEY ("id")
);

CREATE TABLE "SchemeApplication" (
  "id" TEXT NOT NULL,
  "schemeId" TEXT NOT NULL,
  "ministryId" TEXT NOT NULL,
  "userId" INTEGER NOT NULL,
  "applicantName" TEXT NOT NULL,
  "applicantPhone" TEXT NOT NULL,
  "applicantEmail" TEXT,
  "district" TEXT,
  "referenceNumber" TEXT NOT NULL,
  "status" "ApplicationStatus" NOT NULL DEFAULT 'PENDING',
  "remarks" TEXT,
  "documents" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "expectedCompletion" TIMESTAMP(3),
  PRIMARY KEY ("id")
);

CREATE TABLE "FarmerProfile" (
  "id" TEXT NOT NULL,
  "userId" INTEGER NOT NULL,
  "farmerId" TEXT NOT NULL,
  "district" TEXT NOT NULL,
  "taluk" TEXT NOT NULL,
  "village" TEXT NOT NULL,
  "landHolding" DOUBLE PRECISION NOT NULL,
  "soilType" TEXT NOT NULL,
  "irrigationType" "IrrigationType" NOT NULL,
  "crops" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "bankAccount" TEXT,
  "ifscCode" TEXT,
  "isVerified" BOOLEAN NOT NULL DEFAULT false,
  "registeredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  PRIMARY KEY ("id")
);

CREATE TABLE "CropRecord" (
  "id" TEXT NOT NULL,
  "farmerId" TEXT NOT NULL,
  "cropName" TEXT NOT NULL,
  "variety" TEXT NOT NULL,
  "sowingDate" TIMESTAMP(3) NOT NULL,
  "expectedHarvest" TIMESTAMP(3) NOT NULL,
  "areaAcres" DOUBLE PRECISION NOT NULL,
  "irrigated" BOOLEAN NOT NULL DEFAULT false,
  "predictedYield" DOUBLE PRECISION,
  "actualYield" DOUBLE PRECISION,
  "season" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  PRIMARY KEY ("id")
);

CREATE TABLE "SoilHealthRecord" (
  "id" TEXT NOT NULL,
  "farmerId" TEXT NOT NULL,
  "surveyNumber" TEXT NOT NULL,
  "district" TEXT NOT NULL,
  "sampleDate" TIMESTAMP(3) NOT NULL,
  "pH" DOUBLE PRECISION NOT NULL,
  "nitrogen" TEXT NOT NULL,
  "phosphorus" TEXT NOT NULL,
  "potassium" TEXT NOT NULL,
  "organicCarbon" DOUBLE PRECISION NOT NULL,
  "recommendation" TEXT NOT NULL,
  "nextTestDate" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("id")
);

CREATE TABLE "MarketPrice" (
  "id" TEXT NOT NULL,
  "commodity" TEXT NOT NULL,
  "commodityTa" TEXT,
  "market" TEXT NOT NULL,
  "district" TEXT NOT NULL,
  "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "minPrice" DOUBLE PRECISION NOT NULL,
  "maxPrice" DOUBLE PRECISION NOT NULL,
  "modalPrice" DOUBLE PRECISION NOT NULL,
  "unit" TEXT NOT NULL,
  "trend" TEXT NOT NULL,
  "changePercent" DOUBLE PRECISION,
  "source" TEXT NOT NULL DEFAULT 'APMC',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("id")
);

CREATE TABLE "AILog" (
  "id" TEXT NOT NULL,
  "userId" INTEGER,
  "query" TEXT NOT NULL,
  "language" TEXT NOT NULL DEFAULT 'en',
  "routedTo" TEXT,
  "response" TEXT NOT NULL,
  "model" TEXT NOT NULL DEFAULT 'gemini-2.0-flash',
  "latencyMs" INTEGER,
  "helpful" BOOLEAN,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("id")
);

CREATE TABLE "TNDocument" (
  "id" TEXT NOT NULL,
  "userId" INTEGER NOT NULL,
  "documentType" TEXT NOT NULL,
  "fileName" TEXT NOT NULL,
  "fileUrl" TEXT NOT NULL,
  "ministryId" TEXT,
  "schemeId" TEXT,
  "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "User_mobile_number_key" ON "User"("mobile_number");
CREATE UNIQUE INDEX "User_aadhar_number_key" ON "User"("aadhar_number");
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "UserSettings_userId_key" ON "UserSettings"("userId");
CREATE UNIQUE INDEX "AadhaarEnrollment_serviceRequestId_key" ON "AadhaarEnrollment"("serviceRequestId");
CREATE UNIQUE INDEX "PassportApplication_serviceRequestId_key" ON "PassportApplication"("serviceRequestId");
CREATE UNIQUE INDEX "VolunteerRegistration_driveId_userId_key" ON "VolunteerRegistration"("driveId", "userId");
CREATE UNIQUE INDEX "EventRegistration_eventId_userId_key" ON "EventRegistration"("eventId", "userId");
CREATE UNIQUE INDEX "CommunityCenterPayment_bookingId_key" ON "CommunityCenterPayment"("bookingId");
CREATE UNIQUE INDEX "CommunityCenterPayment_razorpayOrderId_key" ON "CommunityCenterPayment"("razorpayOrderId");
CREATE UNIQUE INDEX "PropertyTax_propertyCode_key" ON "PropertyTax"("propertyCode");
CREATE UNIQUE INDEX "PropertyTaxPayment_razorpayOrderId_key" ON "PropertyTaxPayment"("razorpayOrderId");
CREATE UNIQUE INDEX "ParkingSlot_lotId_slotNumber_key" ON "ParkingSlot"("lotId", "slotNumber");
CREATE UNIQUE INDEX "SchemeApplication_referenceNumber_key" ON "SchemeApplication"("referenceNumber");
CREATE UNIQUE INDEX "FarmerProfile_userId_key" ON "FarmerProfile"("userId");
CREATE UNIQUE INDEX "FarmerProfile_farmerId_key" ON "FarmerProfile"("farmerId");

ALTER TABLE "UserSettings" ADD CONSTRAINT "UserSettings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MedicalAid" ADD CONSTRAINT "MedicalAid_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "EmergencyContact" ADD CONSTRAINT "EmergencyContact_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "IssueReport" ADD CONSTRAINT "IssueReport_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "IssueUpdate" ADD CONSTRAINT "IssueUpdate_issueId_fkey" FOREIGN KEY ("issueId") REFERENCES "IssueReport"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SOSAlert" ADD CONSTRAINT "SOSAlert_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SOSLocation" ADD CONSTRAINT "SOSLocation_sosAlertId_fkey" FOREIGN KEY ("sosAlertId") REFERENCES "SOSAlert"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ServiceRequest" ADD CONSTRAINT "ServiceRequest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AadhaarEnrollment" ADD CONSTRAINT "AadhaarEnrollment_serviceRequestId_fkey" FOREIGN KEY ("serviceRequestId") REFERENCES "ServiceRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PassportApplication" ADD CONSTRAINT "PassportApplication_serviceRequestId_fkey" FOREIGN KEY ("serviceRequestId") REFERENCES "ServiceRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Certificate" ADD CONSTRAINT "Certificate_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Bill" ADD CONSTRAINT "Bill_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "VolunteerRegistration" ADD CONSTRAINT "VolunteerRegistration_driveId_fkey" FOREIGN KEY ("driveId") REFERENCES "VolunteerDrive"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "VolunteerRegistration" ADD CONSTRAINT "VolunteerRegistration_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "EventRegistration" ADD CONSTRAINT "EventRegistration_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "LocalEvent"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "EventRegistration" ADD CONSTRAINT "EventRegistration_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LandRecord" ADD CONSTRAINT "LandRecord_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "WasteTracker" ADD CONSTRAINT "WasteTracker_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "WasteMissedReport" ADD CONSTRAINT "WasteMissedReport_wasteTrackerId_fkey" FOREIGN KEY ("wasteTrackerId") REFERENCES "WasteTracker"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "WasteMissedReport" ADD CONSTRAINT "WasteMissedReport_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "CommunityCenterBooking" ADD CONSTRAINT "CommunityCenterBooking_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "CommunityCenterBooking" ADD CONSTRAINT "CommunityCenterBooking_communityCenterId_fkey" FOREIGN KEY ("communityCenterId") REFERENCES "CommunityCenter"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "CommunityCenterPayment" ADD CONSTRAINT "CommunityCenterPayment_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "CommunityCenterBooking"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "CommunityCenterPayment" ADD CONSTRAINT "CommunityCenterPayment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "PropertyTaxBill" ADD CONSTRAINT "PropertyTaxBill_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "PropertyTax"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PropertyTaxPayment" ADD CONSTRAINT "PropertyTaxPayment_billId_fkey" FOREIGN KEY ("billId") REFERENCES "PropertyTaxBill"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ParkingSlot" ADD CONSTRAINT "ParkingSlot_lotId_fkey" FOREIGN KEY ("lotId") REFERENCES "ParkingLot"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ParkingBooking" ADD CONSTRAINT "ParkingBooking_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ParkingBooking" ADD CONSTRAINT "ParkingBooking_slotId_fkey" FOREIGN KEY ("slotId") REFERENCES "ParkingSlot"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ParkingBooking" ADD CONSTRAINT "ParkingBooking_lotId_fkey" FOREIGN KEY ("lotId") REFERENCES "ParkingLot"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Scheme" ADD CONSTRAINT "Scheme_ministryId_fkey" FOREIGN KEY ("ministryId") REFERENCES "Ministry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "SchemeApplication" ADD CONSTRAINT "SchemeApplication_schemeId_fkey" FOREIGN KEY ("schemeId") REFERENCES "Scheme"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "SchemeApplication" ADD CONSTRAINT "SchemeApplication_ministryId_fkey" FOREIGN KEY ("ministryId") REFERENCES "Ministry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "SchemeApplication" ADD CONSTRAINT "SchemeApplication_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "FarmerProfile" ADD CONSTRAINT "FarmerProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CropRecord" ADD CONSTRAINT "CropRecord_farmerId_fkey" FOREIGN KEY ("farmerId") REFERENCES "FarmerProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SoilHealthRecord" ADD CONSTRAINT "SoilHealthRecord_farmerId_fkey" FOREIGN KEY ("farmerId") REFERENCES "FarmerProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TNDocument" ADD CONSTRAINT "TNDocument_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

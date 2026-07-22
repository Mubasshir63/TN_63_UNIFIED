# User Management API Endpoints

### Register User
POST ```/api/users```
```json
{
"full_name": "Raju Singh",
"mobile_number": "9000000005",
"aadhar_number": "555555555555",
"password": "test5",
"role": "USER"
}
```

### Login User
POST ```/api/users/login```
```json
{
"mobile_number": "9000000000",
"password": "test"
}
```
### Get Current User
GET ```/api/users/me```
> Requires Authorization

### Update District
PATCH ```/api/users/me/district```
> Requires Authorization
```json
{
"district": "Ariyalur"
}
```
### Get All Users
GET ```/api/users```
> Requires Authorization

### Get User by ID
GET ```/api/users/{userId}```
> Requires Authorization

### Update User
PUT ```/api/users/{userId}```
> Requires Authorization

### Delete User
DELETE ```/api/users/{userId}```
> Requires Authorization

### Sign Out
POST ```/api/users/signout```
> Frontend clears token

---


# Issue Reporting API Endpoints

### Create Issue (with files)
POST ```/api/issues```
```json
{
  
    "description": "Pothole bus train stand",
    "location": "Anna Nagar, Chennai",
    "type": "POTHOLE",
    "photo": "https://res.cloudinary.com/.../pothole.jpg",
    "video": null,
    "userId": 1
  }
```
### Get all Issues
GET ```/api/issues```

### Get Issue by ID
GET ```/api/issues/{issueId}```

### Get Issues by User
GET ```/api/issues/user/{userId}```

### Update Issue
PUT ```/api/issues/{issueId}```

### Delete Issue
DELETE ```/api/issues/{issueId}```

---

# Land Records Management API Endpoints

### Create
POST ```/api/land-records```
```json
{
  "surveyNumber": "7",
  "pattaNumber": 852,
  "landExtent": 0.45,
  "landClassification": "Dry Land (Punjai)",
  "userId": 1
}
```

### Get all 
GET ```/api/land-records```

### Search
GET ```/api/land-records/search?surveyNumber={survey number}&district={district name}```

### Update
PUT ```/api/land-records/{userId}```

### Delete
DELETE ```/api/land-records/{userId}```

### Get land records for a user
GET ```/api/land-records/user/{userId}```

### Authenticate land record
PATCH ```/api/land-records/{survey number}/authenticate```
```json
{
  "isAuthenticated": true
}
```
---

# waste management API Endpoints

### Create WasteTracker

POST ```/api/waste-tracker```
```json
{
  "userId": 1,
  "nextCollectionDay": "Tue, Fri",
  "startTime": "08:00 AM",
  "endTime": "12:00 PM"
}
```
### Get ALL WasteTrackers

GET ```/api/waste-tracker```

### Get WasteTrackers by User

GET ```/api/waste-tracker/user/{userId}```

### Get WasteTracker by ID

GET ```/api/waste-tracker/{uuid wasteTrackerId}```

### Update Collection Status

PATCH ```/api/waste-tracker/{uuid}/status```
```json
{
  "status": "collected"
}
```
Valid values:

onRoute | collected | delayed | missed

### Delete WasteTracker

DELETE ```/api/waste-tracker/{uuid}```

# Report Missed Collection

### create missed garbage

POST ```/api/waste-tracker/missed```
```json
{
  "wasteTrackerId": "uuid",
  "userId": 1,
  "reason": "Vehicle did not arrive"
}
```
### Get ALL Missed Reports

GET```/api/waste-tracker/missed```

### Get Missed Report by ID

GET ```/api/waste-tracker/missed/{uuid-missedReportId}```

### Get Missed Reports by User

GET ```/api/waste-tracker/missed/user/1```

### Update Missed Report

PATCH ```/api/waste-tracker/missed/{uuid-missedReportId}```

### Delete Missed Report
DELETE ```/api/waste-tracker/missed/{uuid-missedReportId}```

---

# Community Center APIs
### Get all community centers
GET```/api/community-centers```

### Get single community center
GET```/api/community-centers/{uuid-CENTER_ID}```

### Create community center 
POST```/api/community-centers```
> Requires Authorization
```json
{
  "name": "Unity Community Hall",
  "description": "Suitable for weddings and events",
  "capacity": 300,
  "pricePerDay": 8000
}
```

### Update community center 
PUT```/api/community-centers/{uuid-CENTER_ID}```
> Requires Authorization

```json
{
  "pricePerDay": 9000
}
```

### Delete 
DELETE```/api/community-centers/{uuid-CENTER_ID}```
> Requires Authorization

# Community Center Booking APIs

### CREATE BOOKING
POST```/api/community-center-bookings```
> Requires Authorization
```json
{
  "communityCenterId": "0f6d4a0b-3a25-4d18-9d45-8f1e2c9a1234",
  "startDate": "2026-02-10",
  "endDate": "2026-02-12"
}
```
### GET MY BOOKINGS
GET```/api/community-center-bookings/mycenterbooking```
> Requires Authorization

### GET BOOKING BY ID
GET```/api/community-center-bookings/{uuid-bookingId}```
> Requires Authorization

### GET ALL BOOKINGS
GET```/api/community-center-bookings```
> Requires Authorization

### UPDATE BOOKING
PUT
```/api/community-center-bookings/{uuid-bookingId}```
> Requires Authorization
```json
{
  "startDate": "2026-02-11",
  "endDate": "2026-02-13"
}
```

### DELETE BOOKING
DELETE```/api/community-center-bookings/{uuid-bookingId}```
> Requires Authorization

# Community Center booking payment
### CREATE PAYMENT ORDER
POST```/api/community-center-payments/create-order```
```json
{
  "bookingId": "1c5b37d7-1ec9-4678-8679-9b44f56f9a8c"
}
```
### Verify Payment-frontend needed
POST```/api/community-center-payments/verify```
```json
{
  "razorpay_order_id": "order_xxxxx",
  "razorpay_payment_id": "pay_xxxxx",
  "razorpay_signature": "signature_from_razorpay"
}
```
### DEV-ONLY CONFIRM PAYMENT (BACKEND ONLY)

POST```/api/community-center-payments/dev-confirm```
```json
{
  "bookingId": "1c5b37d7-1ec9-4678-8679-9b44f56f9a8c"
}
```
---

# PROPERTY TAX – Property APIs

### Create Property

POST```/api/property-tax```

```json
{
  "propertyCode": "PTX-1001",
  "ownerName": "Ramesh Kumar",
  "address": "12, Anna Nagar, Chennai",
  "zoneCode": "Z10",
  "zoneName": "Kodambakkam"
}
```

### get all Property

GET```/api/property-tax```

### Get Property by Property Code

GET```/api/property-tax/{:propertyCode}```

### Update Property

PUT```/api/property-tax/{:id}```

```json
{
  "ownerName": "Ramesh K",
  "address": "14, Anna Nagar, Chennai"
}
```

### Delete Property

DELETE```/api/property-tax/{:id}```

# PROPERTY TAX Bill – Property APIs

### Create bill
POST```/api/property-tax/bills```	
```json
{
  "propertyId": 2,
  "financialYear": "2024-25",
  "amount": 5
}

```
### Get all bills

GET	```/api/property-tax/bills```	

### Get bill by ID

GET	```/api/property-tax/bills/:id```	

### Update bill

PUT	```/api/property-tax/bills/:id```	

### Delete bill

DELETE	```/api/property-tax/bills/:id```	

# PROPERTY TAX PAYMENT – Property APIs

### CREATE PAYMENT

POST```/api/property-tax/payments/create-order```
```JSON
{
  "billId": 1
}
```
### VERIFY PAYMENT
POST```/api/property-tax/payments/verify```
```json
{
  "razorpay_order_id": "order_ABC123",
  "razorpay_payment_id": "pay_DEF456",
  "razorpay_signature": "generated_signature_here"
}
```

### DEV PAYMENT CONFIRM (BACKEND ONLY)
POST```/api/property-tax/payments/dev-confirm```
```json
{
  "billId": 1
}
```
---
# Parking Lots

### Create Parking Lot

POST ```/api/parking-lots```
```json
{
  "name": "City Center Parking",
  "address": "MG Road, Bengaluru",
  "latitude": 12.9716,
  "longitude": 77.5946,
  "pricePerHour": 50,
  "totalSlots": 20
}
```
### Get All Parking Lots

GET ```/api/parking-lots```

### Get Parking Lot by ID

GET ```/api/parking-lots/{uuid-lotId}```

### Update Parking Lot

PUT ```/api/parking-lots/{uuid-lotId}```
```json
{
  "pricePerHour": 60,
  "isActive": true,
  "availableSlots": 1
}
```
### Delete Parking Lot 

DELETE ```/api/parking-lots/{uuid-lotId}```

# Parking Slots

### Create Parking Slot

POST ```/api/parking-slots```
```json
{
  "lotId": "LOT_ID_HERE",
  "slotNumber": "A1"
}
```
### Get All Slots
GET ```/api/parking-slots```

### Get Slots by Lot
GET ```/api/parking-slots/lot/{lotId}```

### Update Slot Status
PUT ```/api/parking-slots/{slotId}/status```
```json
{
  "status": "OCCUPIED"
}
```
Valid values:

AVAILABLE | RESERVED | OCCUPIED | MAINTENANCE

### delete Slot
DELETE ```/api/parking-slots/{slotId}```

# Parking Bookings

### Create Booking

POST ```/api/parking-bookings```
```json
{
  "userId": 1,
  "lotId": "LOT_ID_HERE",
  "slotId": "SLOT_ID_HERE",
  "startTime": "2026-02-03T10:00:00.000Z",
  "amount": 100
}
```

### Get All Bookings

GET ```/api/parking-bookings```

### Get Booking by ID

GET ```/api/parking-bookings/{id}```

### Get Bookings by User

GET ```/api/parking-bookings/user/{userId}```

### Update Booking Status

PUT ```/api/parking-bookings/{id}/status```
```json
{
  "status": "COMPLETED"
}
```
Valid values:

ACTIVE | COMPLETED | CANCELLED | EXPIRED

### Delete Booking

DELETE ```/api/parking-bookings/{id}```

---

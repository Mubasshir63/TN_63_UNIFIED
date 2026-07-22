# My API Documentation (Harish)

I have developed a comprehensive set of APIs to handle various citizen services, including Aadhaar enrollments, bill downloads, certificates, emergency services, and community engagement. This document details all the endpoints I have implemented, explaining their purpose, request requirements, and expected responses.

---

## 1. Aadhaar Enrollment Services
I built these endpoints to allow users to enroll for new Aadhaar cards and track their applications.

### Create Enrollment
I allow users to submit a new enrollment request.

- **URL:** `/api/aadhaar`
- **Method:** `POST`
- **Headers:** `Authorization: Bearer <token>`
- **Body:**
```json
{
  "fullName": "Your Full Name",
  "dob": "1990-01-01",
  "address": "123, Gandhi Road, Chennai, Tamil Nadu"
}
```
- **Response:**
```json
{
  "id": "uuid-string",
  "userId": 1,
  "serviceType": "AADHAAR_ENROLLMENT",
  "status": "PENDING",
  "details": {
    "fullName": "Your Full Name",
    "dob": "1990-01-01T00:00:00.000Z",
    "address": "123, Gandhi Road, Chennai, Tamil Nadu"
  }
}
```

### Get My Enrollments
I provide a way for users to see their own enrollment history.

- **URL:** `/api/aadhaar/my?page=1&page_size=10`
- **Method:** `GET`
- **Headers:** `Authorization: Bearer <token>`

### Get Enrollment by ID
Get specific details of one enrollment.

- **URL:** `/api/aadhaar/:id`
- **Method:** `GET`
- **Headers:** `Authorization: Bearer <token>`

### Update Enrollment
I allow users to correct their enrollment details if it's still pending.

- **URL:** `/api/aadhaar/:id`
- **Method:** `PUT`
- **Headers:** `Authorization: Bearer <token>`
- **Body:** (Partial updates)
```json
{
  "fullName": "Updated Name",
  "address": "Updated Address"
}
```

### Get All Enrollments (Admin Only)
I provide admins with a paginated list of all Aadhaar enrollments in the system.

- **URL:** `/api/aadhaar?page=1&page_size=10`
- **Method:** `GET`
- **Headers:** `Authorization: Bearer <admin-token>`
- **Access:** ADMIN or OWNER roles only
- **Response:**
```json
{
  "data": [
    {
      "id": "uuid-string",
      "userId": 1,
      "user": {
        "id": 1,
        "full_name": "User Name",
        "mobile_number": "9876543210"
      },
      "serviceType": "AADHAAR_ENROLLMENT",
      "status": "PENDING",
      "details": { ... },
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "pagination": {
    "total_records": 100,
    "current_page": 1,
    "total_pages": 10,
    "next_page": 2,
    "previous_page": null
  }
}
```

### Delete Enrollment (Admin/Owner)
I allow admins or the enrollment owner to delete an enrollment.

- **URL:** `/api/aadhaar/:id`
- **Method:** `DELETE`
- **Headers:** `Authorization: Bearer <token>`
- **Access:** Owner of the enrollment OR Admin/Owner roles
- **Response:**
```json
{
  "message": "Enrollment deleted successfully"
}
```

---

## 2. Download Center - Bills
I implemented a centralized way to download statements and bills.

### Download Bill
I allow downloading PDFs for Property Tax or Utility bills.

- **URL:** `/api/bills/download`
- **Method:** `POST`
- **Headers:** `Authorization: Bearer <token>`
- **Body (Property Tax):**
```json
{
  "billType": "PROPERTY_TAX",
  "enterPropertyId": "PROPERTY-123"
}
```
- **Body (Electricity/Water):**
```json
{
  "billType": "ELECTRICITY", 
  "enterConsumerNumber": "CONS-12345"
}
```
- **Response:**
```json
{
  "success": true,
  "message": "Bill retrieved successfully",
  "pdfUrl": "https://cloudinary.com/..."
}
```

### Get My Bills History
- **URL:** `/api/bills/my`
- **Method:** `GET`
- **Headers:** `Authorization: Bearer <token>`

### Create Bill (Admin Only)
I allow admins to create bills for users in the system.

- **URL:** `/api/bills`
- **Method:** `POST`
- **Headers:** `Authorization: Bearer <admin-token>`
- **Access:** ADMIN or OWNER roles only
- **Body (Property Tax):**
```json
{
  "userId": 1,
  "billType": "PROPERTY_TAX",
  "amount": 5000,
  "dueDate": "2024-12-31",
  "billMonth": "December 2024",
  "propertyId": "PROPERTY-123",
  "pdfUrl": "https://cloudinary.com/..."
}
```
- **Body (Electricity/Water):**
```json
{
  "userId": 1,
  "billType": "ELECTRICITY",
  "amount": 1500,
  "dueDate": "2024-12-31",
  "billMonth": "December 2024",
  "consumerNumber": "CONS-12345",
  "pdfUrl": "https://cloudinary.com/..."
}
```

### Get All Bills (Admin Only)
I provide admins with a paginated list of all bills in the system.

- **URL:** `/api/bills?page=1&page_size=10`
- **Method:** `GET`
- **Headers:** `Authorization: Bearer <admin-token>`
- **Access:** ADMIN or OWNER roles only

### Delete Bill (Admin Only)
I allow admins to delete bills from the system.

- **URL:** `/api/bills/:id`
- **Method:** `DELETE`
- **Headers:** `Authorization: Bearer <admin-token>`
- **Access:** ADMIN or OWNER roles only

---

## 3. Download Center - Certificates
I created this to let users download valid certificates like Aadhaar or Birth Certificates.

### Download Certificate
- **URL:** `/api/certificates/download`
- **Method:** `POST`
- **Headers:** `Authorization: Bearer <token>`
- **Body (Aadhaar):**
```json
{
  "certificateType": "AADHAAR_CARD",
  "enterAadhaar": "123456789012"
}
```
- **Body (Others):**
```json
{
  "certificateType": "BIRTH_CERTIFICATE",
  "enterCertNumber": "CERT-001"
}
```

### Get My Certificates
- **URL:** `/api/certificates/my`
- **Method:** `GET`

### Create Certificate (Admin Only)
I allow admins to create certificates for users in the system.

- **URL:** `/api/certificates`
- **Method:** `POST`
- **Headers:** `Authorization: Bearer <admin-token>`
- **Access:** ADMIN or OWNER roles only
- **Body (Aadhaar Card):**
```json
{
  "userId": 1,
  "certificateType": "AADHAAR_CARD",
  "aadhaarNumber": "123456789012",
  "pdfUrl": "https://cloudinary.com/...",
  "issuedDate": "2024-01-01"
}
```
- **Body (Other Certificates):**
```json
{
  "userId": 1,
  "certificateType": "BIRTH_CERTIFICATE",
  "certificateNumber": "CERT-001",
  "pdfUrl": "https://cloudinary.com/...",
  "issuedDate": "2024-01-01"
}
```

### Get All Certificates (Admin Only)
I provide admins with a paginated list of all certificates in the system.

- **URL:** `/api/certificates?page=1&page_size=10`
- **Method:** `GET`
- **Headers:** `Authorization: Bearer <admin-token>`
- **Access:** ADMIN or OWNER roles only

### Delete Certificate (Admin Only)
I allow admins to delete certificates from the system.

- **URL:** `/api/certificates/:id`
- **Method:** `DELETE`
- **Headers:** `Authorization: Bearer <admin-token>`
- **Access:** ADMIN or OWNER roles only

---

## 4. Content Management System
I designed this for dynamic app content like "Terms of Service" or "Privacy Policy".

### Get Content (Public)
- **URL:** `/api/content/:key`
- **Method:** `GET`
- **Example:** `/api/content/terms_of_service`

### Update Content (Admin)
- **URL:** `/api/content/:key`
- **Method:** `PUT`
- **Headers:** `Authorization: Bearer <token>`
- **Body:**
```json
{
  "title": "Terms of Service",
  "content": "Updated terms..."
}
```

---

## 5. Emergency Services (SOS)
I built a critical SOS system for immediate emergency alerts.

### Start SOS Alert
Triggers an alert with location and device details.

- **URL:** `/api/sos/start`
- **Method:** `POST`
- **Headers:** `Authorization: Bearer <token>`
- **Body:**
```json
{
  "latitude": 13.0827,
  "longitude": 80.2707,
  "deviceInfo": { "model": "Pixel 6", "battery": 80 },
  "accuracy": 10,
  "speed": 0
}
```

### Update SOS Location
Updates real-time location during an active SOS.

- **URL:** `/api/sos/update-location`
- **Method:** `PATCH`
- **Body:**
```json
{
  "sosAlertId": 123,
  "latitude": 13.0830,
  "longitude": 80.2710
}
```

### Upload Evidence Video
I added video upload capability for evidence.

- **URL:** `/api/sos/upload-video`
- **Method:** `POST`
- **Headers:** `Content-Type: multipart/form-data`, `Authorization: Bearer <token>`
- **Body:**
  - `sosAlertId`: Use the ID returned from Start SOS
  - `video`: File upload

### Complete SOS
Closes the alert.

- **URL:** `/api/sos/complete`
- **Method:** `POST`
- **Body:** `{ "sosAlertId": 123 }`

### Get My SOS Alerts
View history of my SOS alerts.

- **URL:** `/api/sos/my`
- **Method:** `GET`

---

## 6. Emergency Contacts
I allow users to manage trusted contacts for emergencies.

### Create Contact
- **URL:** `/api/emergency-contacts`
- **Method:** `POST`
- **Headers:** `Authorization: Bearer <token>`
- **Body:**
```json
{
  "name": "Father",
  "phoneNumber": "9876543210"
}
```

### Get My Contacts
- **URL:** `/api/emergency-contacts`
- **Method:** `GET`

### Update Contact
- **URL:** `/api/emergency-contacts/:id`
- **Method:** `PUT`
- **Body:** `{ "name": "Dad", "phoneNumber": "..." }`

### Delete Contact
- **URL:** `/api/emergency-contacts/:id`
- **Method:** `DELETE`

### Get All Contacts (Admin Only)
I provide admins with a paginated list of all emergency contacts in the system.

- **URL:** `/api/emergency-contacts/all?page=1&page_size=10`
- **Method:** `GET`
- **Headers:** `Authorization: Bearer <admin-token>`
- **Access:** ADMIN or OWNER roles only
- **Response:**
```json
{
  "data": [
    {
      "id": 1,
      "userId": 1,
      "user": {
        "id": 1,
        "full_name": "User Name",
        "mobile_number": "9876543210"
      },
      "name": "Father",
      "phoneNumber": "9876543210",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "pagination": {
    "total_records": 25,
    "current_page": 1,
    "total_pages": 3,
    "next_page": 2,
    "previous_page": null
  }
}
```

---

## 7. Local Events & Community
I created a system for discovering and registering for local events.

### Get Events
- **URL:** `/api/events?category=CULTURAL&page=1`
- **Method:** `GET`
- **Query Params:** `category`, `page`, `page_size`

### Register for Event
- **URL:** `/api/events/register/:eventId`
- **Method:** `POST`
- **Headers:** `Authorization: Bearer <token>`

### Cancel Registration
- **URL:** `/api/events/register/:eventId`
- **Method:** `DELETE`
- **Headers:** `Authorization: Bearer <token>`

### Get My Registrations
- **URL:** `/api/events/my-registrations`
- **Method:** `GET`

### Create Event (Admin)
- **URL:** `/api/events`
- **Method:** `POST`
- **Body:**
```json
{
  "title": "Town Hall",
  "description": "Meeting",
  "category": "MEETING",
  "eventDate": "2024-12-25T10:00:00Z",
  "location": "Center",
  "maxAttendees": 100
}
```

### Update Event (Admin)
- **URL:** `/api/events/:eventId`
- **Method:** `PUT`

---

## 8. Medical Aid Requests
I built a platform for users to request financial medical assistance.

### Create Request
- **URL:** `/api/medical-aid`
- **Method:** `POST`
- **Headers:** `Content-Type: multipart/form-data`, `Authorization: Bearer <token>`
- **Body:**
  - `patientName`: "Name"
  - `age`: 30
  - `hospitalName`: "General Hospital"
  - `story`: "Description of need"
  - `amountNeeded`: 50000
  - `documents`: [File1, File2]

### Get My Requests
- **URL:** `/api/medical-aid/my`
- **Method:** `GET`

### Get Request by ID
- **URL:** `/api/medical-aid/:id`
- **Method:** `GET`

### Update Request
- **URL:** `/api/medical-aid/:id`
- **Method:** `PUT`
- **Headers:** `Content-Type: multipart/form-data`
- **Body:** (Partial updates allowed, including files)

### Delete Request
- **URL:** `/api/medical-aid/:id`
- **Method:** `DELETE`

### Get All Requests (Admin)
- **URL:** `/api/medical-aid`
- **Method:** `GET`
- **Headers:** `Authorization: Bearer <admin-token>`
- **Access:** ADMIN or OWNER roles only
- **Query Params:** `page`, `page_size` (paginated)
- **Response:**
```json
{
  "data": [
    {
      "id": 1,
      "userId": 1,
      "user": {
        "full_name": "User Name",
        "mobile_number": "9876543210"
      },
      "patientName": "Patient Name",
      "age": 30,
      "hospitalName": "General Hospital",
      "story": "Medical need description",
      "amountNeeded": 50000,
      "status": "PENDING",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "pagination": {
    "total_records": 15,
    "current_page": 1,
    "total_pages": 2,
    "next_page": 2,
    "previous_page": null
  }
}
```

**Note:** Medical Aid delete and update endpoints support both owner and admin access control.

---

## 9. Notifications & Announcements
I implemented a robust notification system with FCM support.

### Register FCM Token
Registers a device token for push notifications.

- **URL:** `/api/notifications/register-token`
- **Method:** `POST`
- **Body:** `{ "token": "fcm_token_string" }`

### Remove FCM Token (Logout)
Removes a token so notifications stop on that device.

- **URL:** `/api/notifications/remove-token`
- **Method:** `POST`
- **Body:** `{ "token": "fcm_token_string" }`

### Get Personal Notifications
- **URL:** `/api/notifications/personal`
- **Method:** `GET`

### Mark as Read
- **URL:** `/api/notifications/:id/read`
- **Method:** `PATCH`

### Get Announcements
Fetches public announcements targeted to the user's location.

- **URL:** `/api/notifications/announcements`
- **Method:** `GET`

### Send Announcement (Admin)
I allow admins to broadcast messages.

- **URL:** `/api/notifications/announce`
- **Method:** `POST`
- **Body:**
```json
{
  "title": "Flood Alert",
  "body": "Heavy rains expected in your district.",
  "scope": "DISTRICT",
  "targetLocation": "Chennai",
  "notify": true
}
```

### Send Personal Notification (Admin)
I allow admins to send specific user notifications.

- **URL:** `/api/notifications/notify-user`
- **Method:** `POST`
- **Body:**
```json
{
  "userId": 1,
  "title": "Application Update",
  "body": "Your aadhaar applications is approved.",
  "type": "PERSONAL"
}
```

---

## 10. Passport Services
I added passport application tracking.

### Create Application
- **URL:** `/api/passport`
- **Method:** `POST`
- **Headers:** `Authorization: Bearer <token>`
- **Body:**
```json
{
  "type": "FRESH",
  "applicantName": "User Name",
  "dob": "1995-05-05",
  "placeOfBirth": "City",
  "aadharNumber": "123456789012"
}
```

### Get My Applications
- **URL:** `/api/passport/my`
- **Method:** `GET`

### Get Application by ID
- **URL:** `/api/passport/:id`
- **Method:** `GET`

### Update Application
- **URL:** `/api/passport/:id`
- **Method:** `PUT`
- **Body:** (Partial updates)

### Get All Applications (Admin Only)
I provide admins with a paginated list of all passport applications in the system.

- **URL:** `/api/passport?page=1&page_size=10`
- **Method:** `GET`
- **Headers:** `Authorization: Bearer <admin-token>`
- **Access:** ADMIN or OWNER roles only
- **Response:**
```json
{
  "data": [
    {
      "id": "uuid-string",
      "userId": 1,
      "user": {
        "id": 1,
        "full_name": "User Name",
        "mobile_number": "9876543210"
      },
      "serviceType": "PASSPORT_APPLICATION",
      "status": "PENDING",
      "details": { ... },
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "pagination": {
    "total_records": 50,
    "current_page": 1,
    "total_pages": 5,
    "next_page": 2,
    "previous_page": null
  }
}
```

### Delete Application (Admin/Owner)
I allow admins or the application owner to delete a passport application.

- **URL:** `/api/passport/:id`
- **Method:** `DELETE`
- **Headers:** `Authorization: Bearer <token>`
- **Access:** Owner of the application OR Admin/Owner roles
- **Response:**
```json
{
  "message": "Application deleted successfully"
}
```

---

## 11. Service Requests (Unified)
I created a unified endpoint to view all types of service requests (Aadhaar, Passport, etc.) in one place.

### Get My Service Requests
- **URL:** `/api/service-requests/my`
- **Method:** `GET`
- **Headers:** `Authorization: Bearer <token>`

---

## 12. User Profile Picture
I implemented the ability for users to upload and update their profile pictures.

### Update Profile Picture
- **URL:** `/api/users/me/profile-picture`
- **Method:** `PUT`
- **Headers:** `Content-Type: multipart/form-data`, `Authorization: Bearer <token>`
- **Body:**
  - `profilePicture`: File (Image)

---

## 13. Settings
I allow users to manage their app preferences.

### Get Settings
- **URL:** `/api/settings`
- **Method:** `GET`

### Update Settings
- **URL:** `/api/settings`
- **Method:** `PATCH`
- **Body:**
```json
{
  "pushNotifications": true,
  "language": "en"
}
```

### Change Password
- **URL:** `/api/settings/change-password`
- **Method:** `POST`
- **Body:** `{ "oldPassword": "...", "newPassword": "..." }`

---

## 14. Volunteer Drives
I created a module for volunteering opportunities.

### Get Drives
- **URL:** `/api/volunteers/drives`
- **Method:** `GET`

### Sign Up for Drive
- **URL:** `/api/volunteers/signup/:driveId`
- **Method:** `POST`

### Cancel Registration
- **URL:** `/api/volunteers/signup/:driveId`
- **Method:** `DELETE`

### Get My Registrations
- **URL:** `/api/volunteers/my-registrations`
- **Method:** `GET`

### Create Drive (Admin)
- **URL:** `/api/volunteers/drives`
- **Method:** `POST`
- **Body:**
```json
{
  "title": "Beach Cleanup",
  "eventDate": "2024-06-05",
  "startTime": "06:00 AM",
  "endTime": "09:00 AM",
  "location": "Marina Beach",
  "maxVolunteers": 50
}
```

### Update Drive (Admin)
- **URL:** `/api/volunteers/drives/:driveId`
- **Method:** `PUT`

---

## 15. Utility APIs
I also included some utility endpoints for development.

### Seed Test Data
- **URL:** `/api/test-data/seed/:userId`
- **Method:** `POST`

import express from "express";
import { auth, adminOnly } from "../middleware/auth.ts";
import {
    getVolunteerDrives,
    signUpForDrive,
    getMyRegistrations,
    cancelRegistration,
    createDrive,
    updateDrive
} from "../controllers/volunteerController.ts";
import { paginationMiddleware } from "../middleware/pagination";

const router = express.Router();

router.get("/drives", auth, paginationMiddleware, getVolunteerDrives);
router.post("/drives", auth, adminOnly, createDrive);
router.put("/drives/:driveId", auth, adminOnly, updateDrive);
router.post("/signup/:driveId", auth, signUpForDrive);
router.get("/my-registrations", auth, paginationMiddleware, getMyRegistrations);
router.delete("/signup/:driveId", auth, cancelRegistration);

export default router;

import express from "express";
import { auth, adminOnly } from "../middleware/auth.ts";
import {
    getEvents,
    registerForEvent,
    getMyEventRegistrations,
    cancelEventRegistration,
    createEvent,
    updateEvent
} from "../controllers/eventController.ts";
import { paginationMiddleware } from "../middleware/pagination";

const router = express.Router();

router.get("/", auth, paginationMiddleware, getEvents);
router.post("/", auth, adminOnly, createEvent);
router.put("/:eventId", auth, adminOnly, updateEvent);
router.post("/register/:eventId", auth, registerForEvent);
router.get("/my-registrations", auth, paginationMiddleware, getMyEventRegistrations);
router.delete("/register/:eventId", auth, cancelEventRegistration);

export default router;

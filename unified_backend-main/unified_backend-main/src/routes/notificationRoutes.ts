import express from "express";
import {
    registerToken,
    removeToken,
    getNotifications,
    markAsRead,
    getAnnouncements,
    sendAnnouncement,
    sendPersonalNotification,
} from "../controllers/notificationController.ts";
import { auth, adminOnly } from "../middleware/auth.ts";
import { paginationMiddleware } from "../middleware/pagination.ts";

const router = express.Router();

router.post("/register-token", auth, registerToken);
router.post("/remove-token", auth, removeToken);
router.get("/personal", auth, paginationMiddleware, getNotifications);
router.patch("/:id/read", auth, markAsRead);
router.get("/announcements", auth, paginationMiddleware, getAnnouncements);

// Admin Routes
router.post("/announce", auth, adminOnly, sendAnnouncement);
router.post("/notify-user", auth, adminOnly, sendPersonalNotification);

export default router;

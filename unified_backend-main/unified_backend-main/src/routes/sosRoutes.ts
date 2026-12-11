import express from "express";
import { auth, adminOnly } from "../middleware/auth.ts";
import { startSOS, updateSOSLocation, completeSOS, uploadSOSVideo, getMySOSAlerts, getActiveSOSAlerts, acknowledgeSOS } from "../controllers/sosController.ts";
import { paginationMiddleware } from "../middleware/pagination";
import multer from "multer";
import { videoStorage } from "../lib/cloudinary.ts";

const router = express.Router();
const upload = multer({ storage: videoStorage });

router.post("/start", auth, startSOS);
router.patch("/update-location", auth, updateSOSLocation);
router.post("/complete", auth, completeSOS);
router.post("/upload-video", auth, upload.single("video"), uploadSOSVideo);
router.get("/my", auth, paginationMiddleware, getMySOSAlerts);
router.get("/active", auth, adminOnly, getActiveSOSAlerts);
router.patch("/:id/acknowledge", auth, adminOnly, acknowledgeSOS);

export default router;

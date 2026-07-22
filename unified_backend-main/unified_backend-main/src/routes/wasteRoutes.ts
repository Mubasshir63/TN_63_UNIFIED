// src/routes/waste.routes.ts
import { Router } from "express";
import {
  createWasteTracker,
  getWasteTrackerByUserId,
  getWasteTrackerById,
  updateWasteTrackerStatus,
  deleteWasteTracker,
  getAllWasteTrackers,
} from "../controllers/wasteTrackerController";

import {
  reportMissedCollection,
  getMissedReportsByUser,
  getAllMissedReports,
  getMissedReportById,
  updateMissedReport,
  deleteMissedReport,
} from "../controllers/missedReportController";

const router = Router();

// Missed report
router.post("/missed", reportMissedCollection);
router.get("/missed/user/:userId", getMissedReportsByUser);
router.get("/missed", getAllMissedReports);
router.get("/missed/:id", getMissedReportById);
router.patch("/missed/:id", updateMissedReport);
router.delete("/missed/:id", deleteMissedReport);



// WasteTracker
router.post("/", createWasteTracker);
router.get("/user/:userId", getWasteTrackerByUserId);
router.get("/:id", getWasteTrackerById);
router.get("/", getAllWasteTrackers);
router.patch("/:id/status", updateWasteTrackerStatus);
router.delete("/:id", deleteWasteTracker);





export default router;

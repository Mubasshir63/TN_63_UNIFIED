// src/routes/landRecord.routes.ts
import { Router } from "express"
import {
  createLandRecord,
  getAllLandRecords,
  getLandRecordBySurvey,
  updateLandRecord,
  deleteLandRecord,
  getLandRecordsByUserId,
  updateLandRecordAuthentication
} from "../controllers/landRecordController"

const router = Router()

router.post("/", createLandRecord)
router.get("/", getAllLandRecords)
router.get("/search", getLandRecordBySurvey)
router.put("/:id", updateLandRecord)
router.delete("/:id", deleteLandRecord)
router.get("/user/:userId", getLandRecordsByUserId)

router.patch("/:id/authenticate", updateLandRecordAuthentication)

export default router

import { Router } from "express";
import {
  createSlot,
  getSlotsByLot,
  updateSlotStatus,
  deleteSlot,
  getAllSlots,
} from "../controllers/parkingSlotController";

const router = Router();

router.post("/", createSlot);
router.get("/", getAllSlots);
router.get("/lot/:lotId", getSlotsByLot);
router.put("/:id/status", updateSlotStatus);
router.delete("/:id", deleteSlot);

export default router;

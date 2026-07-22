import { Router } from "express";
import {
  createParkingLot,
  getAllParkingLots,
  getParkingLotById,
  updateParkingLot,
  deleteParkingLot,
} from "../controllers/parkingLotController";

const router = Router();

router.post("/", createParkingLot);
router.get("/", getAllParkingLots);
router.get("/:id", getParkingLotById);
router.put("/:id", updateParkingLot);
router.delete("/:id", deleteParkingLot);

export default router;

import { Router } from "express";
import {
  createBooking,
  getBookingById,
  getUserBookings,
  getAllBookings,
  updateBookingStatus,
  deleteBooking,
} from "../controllers/parkingBookingController";

const router = Router();

router.post("/", createBooking);
router.get("/", getAllBookings);
router.get("/:id", getBookingById);
router.get("/user/:userId", getUserBookings);
router.put("/:id/status", updateBookingStatus);
router.delete("/:id", deleteBooking);

export default router;

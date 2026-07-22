import { Router } from "express";
import {
  createBooking,
  getMyBookings,
  getBookingById,
  getAllBookings,
  updateBooking,
  deleteBooking,
} from "../controllers/communityCenterBookingController";
import { auth } from "../middleware/auth";


const router = Router();

router.post("/", auth, createBooking);
router.get("/mycenterbooking", auth, getMyBookings);
router.get("/:id", auth, getBookingById);

router.get("/", auth, getAllBookings);
router.put("/:id", auth, updateBooking);
router.delete("/:id", auth, deleteBooking);


export default router;

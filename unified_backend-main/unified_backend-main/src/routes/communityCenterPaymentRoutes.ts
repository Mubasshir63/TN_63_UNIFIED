import { Router } from "express";
import { createOrder, devConfirmPayment, verifyPayment } from "../controllers/communityCenterPaymentController";
import { auth } from "../middleware/auth";


const router = Router();

router.post("/create-order", auth, createOrder);
router.post("/verify", auth, verifyPayment);

// DEV ONLY
router.post("/dev-confirm", auth, devConfirmPayment);

export default router;

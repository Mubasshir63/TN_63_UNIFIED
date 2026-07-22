import { Router } from "express";
import {
  createOrder,
  verifyPayment,
  devConfirmPayment
} from "../controllers/propertyTaxPaymentController";

const router = Router();

router.post("/create-order", createOrder);
router.post("/verify", verifyPayment);
router.post("/dev-confirm", devConfirmPayment);

export default router;

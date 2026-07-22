import { Router } from "express";
import {
  createBill,
  getAllBills,
  getBillById,
  updateBill,
  deleteBill
} from "../controllers/propertyTaxBillController";

const router = Router();

router.post("/", createBill);
router.get("/", getAllBills);
router.get("/:id", getBillById);
router.put("/:id", updateBill);
router.delete("/:id", deleteBill);

export default router;

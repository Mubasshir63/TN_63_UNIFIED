import express from "express";
import { auth } from "../middleware/auth.ts";
import { downloadBill, getMyBills, createBill, getAllBills, deleteBill } from "../controllers/billController.ts";
import { paginationMiddleware } from "../middleware/pagination";
import { adminOnly } from "../middleware/auth.ts";

const router = express.Router();

router.post("/", auth, adminOnly, createBill);

router.get("/", auth, adminOnly, paginationMiddleware, getAllBills);

router.post("/download", auth, downloadBill);
router.get("/my", auth, paginationMiddleware, getMyBills);

router.delete("/:id", auth, adminOnly, deleteBill);

export default router;

import express from "express";
import { auth } from "../middleware/auth.ts";
import {
    createEnrollment,
    getMyEnrollments,
    getEnrollmentById,
    updateEnrollment,
    getAllEnrollments,
    deleteEnrollment
} from "../controllers/aadhaarController.ts";


import { paginationMiddleware } from "../middleware/pagination";
import { adminOnly } from "../middleware/auth.ts";

const router = express.Router();

router.post("/", auth, createEnrollment);

router.get("/", auth, adminOnly, paginationMiddleware, getAllEnrollments);

router.get("/my", auth, paginationMiddleware, getMyEnrollments);

router.get("/:id", auth, getEnrollmentById);

router.put("/:id", auth, updateEnrollment);

router.delete("/:id", auth, deleteEnrollment);

export default router;


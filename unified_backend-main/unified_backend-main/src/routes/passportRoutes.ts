import express from "express";
import { auth } from "../middleware/auth.ts";
import {
    createApplication,
    getMyApplications,
    getApplicationById,
    updateApplication,
    getAllApplications,
    deleteApplication
} from "../controllers/passportController.ts";


import { paginationMiddleware } from "../middleware/pagination";
import { adminOnly } from "../middleware/auth.ts";

const router = express.Router();

router.post("/", auth, createApplication);

router.get("/", auth, adminOnly, paginationMiddleware, getAllApplications);

router.get("/my", auth, paginationMiddleware, getMyApplications);

router.get("/:id", auth, getApplicationById);

router.put("/:id", auth, updateApplication);

router.delete("/:id", auth, deleteApplication);

export default router;


import express from "express";
import multer from "multer";
import { auth, adminOnly } from "../middleware/auth.ts";
import { fileStorage } from "../lib/cloudinary.ts";
import { paginationMiddleware } from "../middleware/pagination";
import {
    createRequest,
    getAllRequests,
    getMyRequests,
    getRequestById,
    deleteRequest,
    updateRequest,
} from "../controllers/medicalAidController.ts";

const router = express.Router();
const upload = multer({ storage: fileStorage });

router.post(
    "/",
    auth,
    upload.array("documents", 5),
    createRequest
);

router.get("/", auth, adminOnly, paginationMiddleware, getAllRequests);

router.get("/my", auth, paginationMiddleware, getMyRequests);

router.get("/:id", auth, getRequestById);

router.put(
    "/:id",
    auth,
    upload.array("documents", 5),
    updateRequest
);

router.delete("/:id", auth, deleteRequest);

export default router;

import express from "express";
import { auth } from "../middleware/auth.ts";
import { downloadCertificate, getMyCertificates, createCertificate, getAllCertificates, deleteCertificate } from "../controllers/certificateController.ts";
import { paginationMiddleware } from "../middleware/pagination";
import { adminOnly } from "../middleware/auth.ts";

const router = express.Router();

router.post("/", auth, adminOnly, createCertificate);

router.get("/", auth, adminOnly, paginationMiddleware, getAllCertificates);

router.post("/download", auth, downloadCertificate);

router.get("/my", auth, paginationMiddleware, getMyCertificates);

router.delete("/:id", auth, adminOnly, deleteCertificate);

export default router;

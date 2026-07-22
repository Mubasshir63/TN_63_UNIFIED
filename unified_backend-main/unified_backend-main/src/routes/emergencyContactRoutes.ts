import express from "express";
import { auth, adminOnly } from "../middleware/auth.ts";
import { paginationMiddleware } from "../middleware/pagination";
import {
    getAllContacts,
    createContact,
    getMyContacts,
    updateContact,
    deleteContact,
} from "../controllers/emergencyContactController.ts";

const router = express.Router();

// Admin routes
router.get("/all", auth, adminOnly, paginationMiddleware, getAllContacts);

// User routes
router.post("/", auth, createContact);
router.get("/", auth, getMyContacts);
router.put("/:id", auth, updateContact);
router.delete("/:id", auth, deleteContact);

export default router;

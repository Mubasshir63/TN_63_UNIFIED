import express from "express";
import { auth } from "../middleware/auth.ts";
import {
    getSettings,
    updateSettings,
    changePassword,
} from "../controllers/settingsController.ts";

const router = express.Router();

router.get("/", auth, getSettings);
router.patch("/", auth, updateSettings);
router.post("/change-password", auth, changePassword);

export default router;

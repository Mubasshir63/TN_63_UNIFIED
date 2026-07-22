import express from "express";
import { auth, adminOnly } from "../middleware/auth.ts";
import { getContent, updateContent } from "../controllers/contentController.ts";

const router = express.Router();

router.get("/:key", getContent);
router.put("/:key", auth, adminOnly, updateContent);

export default router;

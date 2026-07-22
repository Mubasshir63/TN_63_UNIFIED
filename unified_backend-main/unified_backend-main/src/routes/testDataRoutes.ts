import express from "express";
import { seedUserData } from "../controllers/testDataController.ts";

const router = express.Router();

// Define router for seeding data
router.post("/seed/:userId", seedUserData);

export default router;

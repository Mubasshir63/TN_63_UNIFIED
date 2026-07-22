import express from "express";
import { auth } from "../middleware/auth.ts";
import { getMyServiceRequests } from "../controllers/serviceRequestController.ts";

import { paginationMiddleware } from "../middleware/pagination";

const router = express.Router();

router.get("/my", auth, paginationMiddleware, getMyServiceRequests);

export default router;

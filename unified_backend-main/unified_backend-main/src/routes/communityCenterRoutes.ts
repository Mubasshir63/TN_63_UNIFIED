import { Router } from "express";
import {
  getCommunityCenters,
  getCommunityCenterById,
  createCommunityCenter,
  updateCommunityCenter,
  deleteCommunityCenter,
} from "../controllers/communityCenterController";
import { auth } from "../middleware/auth";

const router = Router();

router.get("/", getCommunityCenters);
router.get("/:id", getCommunityCenterById);

router.post("/", auth,  createCommunityCenter);
router.put("/:id", auth,  updateCommunityCenter);
router.delete("/:id", auth,  deleteCommunityCenter);

export default router;

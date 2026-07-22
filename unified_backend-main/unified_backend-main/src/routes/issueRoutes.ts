import { Router } from "express";
import {
  createIssue,
  getIssues,
  getIssueById,
  updateIssue,
  deleteIssue,
  getIssuesByUserId,
} from "../controllers/issueController";
import { upload } from "../middleware/cloudinaryUpload";
import { paginationMiddleware } from "../middleware/pagination";

const router = Router();

router.post(
    "/",
    upload.fields([
      { name: "photo", maxCount: 1 },
      { name: "video", maxCount: 1 },
    ]),
    createIssue
  );
router.get("/", paginationMiddleware, getIssues);
router.get("/:id", getIssueById);
router.get("/user/:userId", paginationMiddleware, getIssuesByUserId);
router.put("/:id", updateIssue);
router.delete("/:id", deleteIssue);

export default router;



import { Router } from "express";
import {
  createIssue,
  getIssues,
  getMyIssues,
  getIssueById,
  updateIssue,
  updateIssueStatus,
  addRemark,
  deleteIssue,
  getIssuesByUserId,
  getBoard,
  toggleUpvote,
} from "../controllers/issueController";
import { upload } from "../middleware/cloudinaryUpload";
import { paginationMiddleware } from "../middleware/pagination";
import { auth, adminOnly, officialOnly } from "../middleware/auth";

const router = Router();

// Every complaint route needs a logged-in user.
router.use(auth);

router.post(
  "/",
  upload.fields([
    { name: "photo", maxCount: 1 },
    { name: "video", maxCount: 1 },
  ]),
  createIssue
);
router.get("/", officialOnly, paginationMiddleware, getIssues);   // the official's own desk
router.get("/board", getBoard);
router.post("/:id/upvote", toggleUpvote);
router.get("/mine", paginationMiddleware, getMyIssues);
router.get("/user/:userId", paginationMiddleware, getIssuesByUserId);
router.patch("/:id/status", officialOnly, updateIssueStatus);  // minister gets 403 inside
router.post("/:id/remark", officialOnly, addRemark);
router.get("/:id", getIssueById);
router.put("/:id", updateIssue);
router.delete("/:id", adminOnly, deleteIssue);

export default router;

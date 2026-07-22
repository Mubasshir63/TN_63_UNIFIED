import express from "express";
import {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  loginUser,
  signoutUser,
  getCurrentUser,
  updateDistrict,
  updateProfilePicture,
  voiceEnroll,
  voiceLogin,
} from "../controllers/userController.ts";
import { auth } from "../middleware/auth.ts";

const router = express.Router();

import multer from "multer";
import { fileStorage } from "../lib/cloudinary.ts";

const upload = multer({ storage: fileStorage });
const memoryUpload = multer({ storage: multer.memoryStorage() });

router.post("/", createUser);            // register
router.post("/login", loginUser);        // login
router.post("/voice-enroll", auth, memoryUpload.single("audio"), voiceEnroll);
router.post("/voice-login", memoryUpload.single("audio"), voiceLogin);
router.get("/me", auth, getCurrentUser);
router.patch("/me/district", auth, updateDistrict);
router.put("/me/profile-picture", auth, upload.single("profilePicture"), updateProfilePicture);
router.get("/", auth, getUsers);
router.get("/:id", auth, getUserById);
router.put("/:id", auth, updateUser);
router.delete("/:id", auth, deleteUser);

router.patch("/profile", auth, updateUser);   // PATCH /api/users/profile to update own profile
router.post("/signout", signoutUser);    // frontend clears token


export default router;

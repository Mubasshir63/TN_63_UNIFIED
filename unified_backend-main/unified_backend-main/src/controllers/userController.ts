import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma";
import { AuthRequest } from "../types/auth";

const JWT_SECRET = process.env.JWT_SECRET as string;

// Create user
export const createUser = async (req: Request, res: Response) => {
  try {
    const { password, mobile_number, role, ...rest } = req.body;

    const existingUser = await prisma.user.findUnique({
      where: { mobile_number },
    });

    if (existingUser) {
      return res.status(409).json({ message: "User with this mobile number already exists" });
    }

    const hashed = await bcrypt.hash(password, 10);

    // Map input role from frontend
    let dbRole: "USER" | "ADMIN" | "OWNER" = "USER";
    if (role === "official" || role === "ADMIN" || role === "OWNER") {
      dbRole = "ADMIN";
    }

    const user = await prisma.user.create({
      data: { ...rest, mobile_number, password: hashed, role: dbRole },
    });

    const mappedUser = {
      ...user,
      password: undefined,
      role: user.role === "ADMIN" || user.role === "OWNER" ? "official" : "citizen",
    };

    res.status(201).json({
      message: "User created",
      user: mappedUser,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};


// Get all users
export const getUsers = async (_: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany();
    res.json(users);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// Get user by id
export const getUserById = async (req: Request, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: Number(req.params.id) },
    });
    res.json(user);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// Update user
export const updateUser = async (req: Request, res: Response) => {
  try {
    // Support both PUT /:id and PATCH /profile (which has no id param)
    const authReq = req as any;
    const userId = req.params.id ? Number(req.params.id) : authReq.user?.id;
    if (!userId) return res.status(400).json({ error: "User ID required" });

    // Sanitize — never allow password/role to be changed via this endpoint
    const { password, role, ...safeBody } = req.body;

    const user = await prisma.user.update({
      where: { id: userId },
      data: safeBody,
    });
    res.json(user);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// Delete user
export const deleteUser = async (req: Request, res: Response) => {
  try {
    await prisma.user.delete({ where: { id: Number(req.params.id) } });
    res.json({ message: "User deleted" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

export const loginUser = async (req: Request, res: Response) => {
  try {
    const { mobile_number, email, identifier, password } = req.body;
    const loginId = identifier || mobile_number || email;

    if (!loginId) {
      return res.status(400).json({ message: "Mobile number or email is required" });
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { mobile_number: loginId },
          { email: loginId }
        ]
      }
    });

    if (!user)
      return res.status(400).json({ message: "Invalid credentials" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid)
      return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: user.id, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    const mappedUser = {
      ...user,
      password: undefined,
      role: user.role === "ADMIN" || user.role === "OWNER" ? "official" : "citizen",
    };

    res.json({
      message: "Logged in",
      token,
      user: mappedUser,
    });

  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};


export const signoutUser = (_: Request, res: Response) => {
  res.json({ message: "Signed out (client should delete token)" });
};


export const getCurrentUser = async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: {
      id: true,
      full_name: true,
      mobile_number: true,
      aadhar_number: true,
      role: true,
      district: true,
      profilePicture: true,
      created_at: true,
    },
  });

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const mappedUser = {
    ...user,
    role: user.role === "ADMIN" || user.role === "OWNER" ? "official" : "citizen",
  };

  res.json(mappedUser);
};




export const updateDistrict = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userId = req.user.id;
    const { district } = req.body;

    if (!district || typeof district !== "string") {
      return res.status(400).json({ message: "District is required" });
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: { district },
      select: {
        id: true,
        full_name: true,
        district: true,
        role: true,
      },
    });

    res.json({
      message: "District updated successfully",
      user,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

export const updateProfilePicture = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const userId = req.user.id;
    const profilePicture = req.file.path; // Cloudinary URL from middleware

    const user = await prisma.user.update({
      where: { id: userId },
      data: { profilePicture },
      select: {
        id: true,
        full_name: true,
        profilePicture: true,
      },
    });

    res.json({
      message: "Profile picture updated successfully",
      user,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

export const voiceEnroll = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    if (!req.file) {
      return res.status(400).json({ message: "No audio file provided" });
    }

    const userId = req.user.id;

    // Send file to FastAPI AI service
    const formData = new FormData();
    const blob = new Blob([new Uint8Array(req.file.buffer)], { type: req.file.mimetype });
    formData.append("file", blob, req.file.originalname || "audio.wav");
    formData.append("user_id", String(userId));

    const response = await fetch("http://localhost:8000/voice-enroll", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(response.status).json({ message: `AI Service Error: ${errorText}` });
    }

    const result = await response.json();

    // Mark voice as enrolled in database
    await prisma.user.update({
      where: { id: userId },
      data: { voiceEnrolled: true },
    });

    res.json({
      message: "Voice print enrolled successfully",
      aiResponse: result,
    });
  } catch (err: any) {
    console.error("Voice Enroll Error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const voiceLogin = async (req: Request, res: Response) => {
  try {
    const { mobile_number } = req.body;
    if (!mobile_number) {
      return res.status(400).json({ message: "Mobile number is required" });
    }
    if (!req.file) {
      return res.status(400).json({ message: "No audio file provided" });
    }

    const user = await prisma.user.findUnique({
      where: { mobile_number },
    });

    if (!user) {
      return res.status(404).json({ message: "User with this mobile number does not exist" });
    }

    if (!user.voiceEnrolled) {
      return res.status(400).json({ message: "Voice profile not enrolled for this user" });
    }

    // Call FastAPI AI service to verify speaker
    const formData = new FormData();
    const blob = new Blob([new Uint8Array(req.file.buffer)], { type: req.file.mimetype });
    formData.append("file", blob, req.file.originalname || "audio.wav");
    formData.append("user_id", String(user.id));

    const response = await fetch("http://localhost:8000/voice-verify", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(response.status).json({ message: `AI Service Verification Error: ${errorText}` });
    }

    const result = await response.json();

    if (!result.verified) {
      return res.status(401).json({
        message: "Voice authentication failed (speaker mismatch)",
        confidence: result.confidence,
      });
    }

    // Verification succeeded! Log user in
    const token = jwt.sign(
      { id: user.id, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    const mappedUser = {
      ...user,
      password: undefined,
      role: user.role === "ADMIN" || user.role === "OWNER" ? "official" : "citizen",
    };

    res.json({
      message: "Voice authentication succeeded",
      token,
      user: mappedUser,
      confidence: result.confidence,
    });
  } catch (err: any) {
    console.error("Voice Login Error:", err);
    res.status(500).json({ error: err.message });
  }
};

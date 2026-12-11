import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma";
import { AuthRequest } from "../types/auth";
import { lockedFor, recordFailure, recordSuccess, safeUser } from "../utils/security";
import { clientRole, isGovRole, isStateAdmin, publicDesk, GOV_ROLES, DEPARTMENTS } from "../utils/routing";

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
    // Public registration can only ever create citizens. Official/admin
    // accounts are created by the seed script (see prisma/seed.ts).
    void role;
    const dbRole: "USER" = "USER";

    const user = await prisma.user.create({
      data: { ...rest, mobile_number, password: hashed, role: dbRole },
    });

    const mappedUser = {
      ...safeUser(user),
      role: clientRole(user.role),
      govRole: isGovRole(user.role) || isStateAdmin(user.role) ? user.role : null,
      ...publicDesk(user),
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
    const users = await prisma.user.findMany({
      select: {
        id: true, full_name: true, mobile_number: true, email: true,
        role: true, district: true, state: true, created_at: true,
      },
    });
    res.json(users);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// Get user by id
export const getUserById = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const targetId = Number(req.params.id);
    const isAdminUser = authReq.user?.role === "ADMIN" || authReq.user?.role === "OWNER";
    if (!isAdminUser && authReq.user?.id !== targetId) {
      return res.status(403).json({ error: "Access denied" });
    }
    const user = await prisma.user.findUnique({
      where: { id: targetId },
    });
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ ...user, password: undefined });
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
    const isAdminUser = authReq.user?.role === "ADMIN" || authReq.user?.role === "OWNER";
    if (!isAdminUser && authReq.user?.id !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Sanitize — never allow password/role to be changed via this endpoint
    const { password, role, ...safeBody } = req.body;

    const user = await prisma.user.update({
      where: { id: userId },
      data: safeBody,
    });
    res.json({ ...user, password: undefined });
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

    const wait = lockedFor(String(loginId));
    if (wait > 0) {
      return res.status(429).json({ message: `Too many wrong attempts. Try again in ${Math.ceil(wait / 60)} minutes.` });
    }

    if (!user) {
      recordFailure(String(loginId));
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const valid = await bcrypt.compare(String(password || ""), user.password);
    if (!valid) {
      recordFailure(String(loginId));
      return res.status(400).json({ message: "Invalid credentials" });
    }
    recordSuccess(String(loginId));

    const token = jwt.sign(
      { id: user.id, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    const mappedUser = {
      ...safeUser(user),
      role: clientRole(user.role),
      govRole: isGovRole(user.role) || isStateAdmin(user.role) ? user.role : null,
      ...publicDesk(user),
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
      designation: true, department: true, govLevel: true, taluk: true, village: true, constituency: true,
    },
  });

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const mappedUser = {
    ...user,
    role: clientRole(user.role),
      govRole: isGovRole(user.role) || isStateAdmin(user.role) ? user.role : null,
      ...publicDesk(user),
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
      ...safeUser(user),
      role: clientRole(user.role),
      govRole: isGovRole(user.role) || isStateAdmin(user.role) ? user.role : null,
      ...publicDesk(user),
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


/** State admin: create a login for a minister, an MLA or an officer. */
export const createOfficial = async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    const role = String(b.role || "").toUpperCase();
    if (!(GOV_ROLES as readonly string[]).includes(role)) {
      return res.status(400).json({ error: "role must be MINISTER, MLA or OFFICER" });
    }
    for (const k of ["full_name", "email", "password", "district"]) {
      if (!b[k] || !String(b[k]).trim()) return res.status(400).json({ error: `${k} is required` });
    }
    if (String(b.password).length < 8) return res.status(400).json({ error: "Password must be at least 8 characters" });
    if ((role === "MINISTER" || role === "OFFICER") && !DEPARTMENTS.includes(b.department)) {
      return res.status(400).json({ error: `department must be one of: ${DEPARTMENTS.join(", ")}` });
    }
    if (role === "MLA" && !b.constituency) return res.status(400).json({ error: "constituency is required for an MLA" });
    const level = role === "OFFICER" ? String(b.govLevel || "DISTRICT").toUpperCase() : role === "MINISTER" ? "STATE" : "TALUK";
    if (!["STATE", "DISTRICT", "TALUK", "VILLAGE"].includes(level)) return res.status(400).json({ error: "Invalid govLevel" });
    if (level === "TALUK" && role === "OFFICER" && !b.taluk) return res.status(400).json({ error: "taluk is required for a taluk officer" });
    if (level === "VILLAGE" && !b.village) return res.status(400).json({ error: "village is required for a village officer" });

    const email = String(b.email).trim().toLowerCase();
    const mobile = String(b.mobile_number || `gov-${Date.now()}-${Math.floor(Math.random() * 1e4)}`);
    const user = await prisma.user.create({
      data: {
        full_name: String(b.full_name).trim(),
        email,
        mobile_number: mobile,
        aadhar_number: `GOV-${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
        password: await bcrypt.hash(String(b.password), 10),
        role: role as any,
        state: "Tamil Nadu",
        district: String(b.district).trim(),
        designation: b.designation ? String(b.designation) : null,
        department: b.department || null,
        govLevel: level as any,
        taluk: b.taluk ? String(b.taluk).trim() : null,
        village: b.village ? String(b.village).trim() : null,
        constituency: b.constituency ? String(b.constituency).trim() : null,
      },
    });
    res.status(201).json({ id: user.id, full_name: user.full_name, email: user.email, role: user.role, ...publicDesk(user), district: user.district });
  } catch (e: any) {
    if (e?.code === "P2002") return res.status(409).json({ error: "That email or mobile number already has an account" });
    res.status(500).json({ error: "Failed to create the official" });
  }
};

/** State admin: all government logins. */
export const listOfficials = async (_req: AuthRequest, res: Response) => {
  const users = await prisma.user.findMany({
    where: { role: { in: ["MINISTER", "MLA", "OFFICER"] } },
    select: { id: true, full_name: true, email: true, role: true, district: true, designation: true, department: true, govLevel: true, taluk: true, village: true, constituency: true },
    orderBy: [{ role: "asc" }, { full_name: "asc" }],
  });
  res.json({ data: users });
};

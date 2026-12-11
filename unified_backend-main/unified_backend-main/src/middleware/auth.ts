import { Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { AuthRequest } from "../types/auth";

const JWT_SECRET = process.env.JWT_SECRET as string;

type JwtPayload = {
  id: number;
  role: "USER" | "ADMIN" | "OWNER" | "MINISTER" | "MLA" | "OFFICER";
};

export const auth = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const header = req.headers.authorization;
  if (!header) {
    return res.status(401).json({ message: "Missing token" });
  }

  const token = header.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;

    req.user = decoded; // ✅ SAFE: AuthRequest allows `user`
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

export const adminOnly = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  if (req.user.role !== "ADMIN" && req.user.role !== "OWNER") {
    return res.status(403).json({ message: "Access denied. Admin or Owner role required." });
  }

  next();
};

/** Any government account: state admin, minister, MLA or officer. */
export const officialOnly = (req: AuthRequest, res: Response, next: NextFunction) => {
  const role = req.user?.role;
  if (!role) return res.status(401).json({ message: "Unauthorized" });
  if (role === "USER") return res.status(403).json({ message: "Government account required." });
  next();
};

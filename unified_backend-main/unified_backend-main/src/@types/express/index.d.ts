import "express";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        role: "USER" | "ADMIN" | "OWNER" | "MINISTER" | "MLA" | "OFFICER";
      };
      pagination: {
        page: number;
        limit: number;
        skip: number;
        take: number;
      };
    }
  }
}
export {};
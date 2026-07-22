// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { Request } from "express";

declare global {
  namespace Express {
    interface Request {
      user?: { // Made optional as it might not be present on all requests (e.g. public endpoints)
        id: number;
        role?: string;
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

export { };

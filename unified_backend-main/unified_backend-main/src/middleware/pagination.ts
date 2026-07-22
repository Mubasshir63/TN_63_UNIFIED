import { Request, Response, NextFunction } from "express";

export const paginationMiddleware = (req: Request, res: Response, next: NextFunction) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const pageSize = parseInt(req.query.page_size as string) || 10;

        const validPage = page > 0 ? page : 1;
        const validLimit = pageSize > 0 && pageSize <= 100 ? pageSize : 10;

        const skip = (validPage - 1) * validLimit;
        const take = validLimit;

        req.pagination = {
            page: validPage,
            limit: validLimit,
            skip,
            take,
        };

        next();
    } catch (error) {
        console.error("Pagination Middleware Error:", error);
        next(); // Proceed with defaults if something goes wrong, or handle error
    }
};

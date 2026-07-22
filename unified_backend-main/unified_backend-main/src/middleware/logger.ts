import { Request, Response, NextFunction } from "express";

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();
    const { method, url } = req;

    // Sanitize body to avoid logging sensitive info
    const sanitizeBody = (body: any) => {
        if (!body) return body;
        const sanitized = { ...body };
        const sensitiveFields = ["password", "token", "newPassword", "oldPassword", "confirmPassword"];

        sensitiveFields.forEach(field => {
            if (sanitized[field]) sanitized[field] = "***REDACTED***";
        });

        return sanitized;
    };

    console.log(`[${new Date().toISOString()}] 🚀 Request: ${method} ${url}`);
    if (req.body && Object.keys(req.body).length > 0) {
        console.log("📝 Body:", JSON.stringify(sanitizeBody(req.body), null, 2));
    }

    res.on("finish", () => {
        const duration = Date.now() - start;
        const status = res.statusCode;
        const color = status >= 500 ? "🔴" : status >= 400 ? "Wm" : status >= 300 ? "🔵" : "mn";

        console.log(`[${new Date().toISOString()}] ${color} Response: ${method} ${url} ${status} - ${duration}ms`);
    });

    next();
};

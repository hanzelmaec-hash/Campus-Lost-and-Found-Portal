
import { Request, Response, NextFunction, ErrorRequestHandler } from "express";

// Handle routes that do not exist
export const notFound = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    res.status(404).json({
        message: `Route not found: ${req.originalUrl}`
    });
};

// Centralized error handler
export const errorHandler: ErrorRequestHandler = (
    error,
    req,
    res,
    next
) => {
    console.error("Server Error:", error);

    const err = error as {
        status?: number;
        message?: string;
    };

    const statusCode =
        typeof err.status === "number" ? err.status : 500;

    res.status(statusCode).json({
        message: statusCode === 500
            ? "Internal server error."
            : err.message || "Something went wrong."
    });
};

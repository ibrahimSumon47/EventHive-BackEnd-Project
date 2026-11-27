import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError } from "../utils/AppError";

export const notFoundHandler = (
    _req: Request,
    _res: Response,
    next: NextFunction
): void => {
    next(new AppError(404, "Route not found"));
};

export const errorHandler = (
    err: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction
): void => {
    if (err instanceof AppError) {
        res.status(err.statusCode).json({
            success: false,
            message: err.message,
            ...(err.errors ? { errors: err.errors } : {}),
        });
        return;
    }

    if (err instanceof ZodError) {
        const errors = err.issues.map((issue) => ({
            field: issue.path.join(".") || "body",
            message: issue.message,
        }));

        res.status(400).json({
            success: false,
            message: "Validation Error",
            errors,
        });
        return;
    }

    if (err instanceof SyntaxError && "status" in err) {
        res.status(400).json({
            success: false,
            message: "Invalid JSON payload",
        });
        return;
    }

    const dbError = err as { code?: string };
    if (dbError && dbError.code === "23505") {
        res.status(409).json({
            success: false,
            message: "Resource already exists",
        });
        return;
    }

    if (
        dbError &&
        (dbError.code === "22P02" ||
            dbError.code === "23514" ||
            dbError.code === "23503")
    ) {
        res.status(400).json({
            success: false,
            message: "Invalid input or constraint violation",
        });
        return;
    }

    console.error("Unhandled error:", err);
    res.status(500).json({
        success: false,
        message: "Internal server error",
    });
};
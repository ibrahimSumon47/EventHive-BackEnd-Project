import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { AuthUser, UserRole } from "../types/express";
import { AppError } from "../utils/AppError";

export const authenticate = (
    req: Request,
    _res: Response,
    next: NextFunction
): void => {
    const authHeader = req.headers.authorization;

    if (!authHeader || typeof authHeader !== "string") {
        throw new AppError(401, "Authorization token is missing");
    }

    let token = authHeader.trim();
    if (token.toLowerCase().startsWith("bearer ")) {
        token = token.slice(7).trim();
    }

    if (!token) {
        throw new AppError(401, "Authorization token is missing");
    }

    try {
        const decoded = jwt.verify(token, env.JWT_SECRET) as AuthUser;

        if (
            !decoded ||
            typeof decoded.id !== "number" ||
            (decoded.role !== "attendee" && decoded.role !== "organizer")
        ) {
            throw new AppError(401, "Invalid token payload");
        }

        req.user = {
            id: decoded.id,
            role: decoded.role,
        };

        next();
    } catch {
        throw new AppError(401, "Invalid or expired token");
    }
};

export const authorize = (...allowedRoles: UserRole[]) => {
    return (req: Request, _res: Response, next: NextFunction): void => {
        if (!req.user) {
            throw new AppError(401, "Unauthorized");
        }

        if (!allowedRoles.includes(req.user.role)) {
            throw new AppError(403, "Forbidden: insufficient role permissions");
        }

        next();
    };
};
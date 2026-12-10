import type { NextFunction, Request, Response } from "express";
import type { AuthRequest } from "../types/user.types.ts";
import createHttpError from "http-errors";

export const canAccess = (roles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const _req = req as AuthRequest;

        const role = _req.auth.role;
        if (!roles.includes(role)) {
            const error = createHttpError(
                403,
                "Forbidden: You do not have permission to access this resource."
            );

            next(error);
            return;
        }

        next();
    };
};

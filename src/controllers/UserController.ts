import type { NextFunction, Request, Response } from "express";
import type { UserServices } from "../services/user.service.ts";
import type { RegisterUserRequest } from "../types/user.types.ts";
import { validationResult } from "express-validator";
import createHttpError from "http-errors";
import type { Logger } from "winston";

export class UserController {
    constructor(
        private readonly userServices: UserServices,
        private readonly logger: Logger
    ) {}
    async create(req: RegisterUserRequest, res: Response, next: NextFunction) {
        try {
            const result = validationResult(req);
            if (!result.isEmpty()) {
                return res
                    .status(400)
                    .json({ errors: result.array({ onlyFirstError: true }) });
            }
            const { firstname, lastname, email, password, role, tenantId } =
                req.body;
            const user = await this.userServices.create({
                firstname,
                lastname,
                email,
                password,
                role,
                tenantId,
            });
            return res.status(201).json({ id: user.id });
        } catch (err) {
            next(err);
            return;
        }
    }

    async delete(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = req.params.id;

            if (Number.isNaN(Number(userId))) {
                next(createHttpError(400, "Invalid url param."));
                return;
            }

            await this.userServices.deleteById(Number(req.params.id));
            this.logger.info("User has been removed from the database", {
                id: userId,
            });

            return res.json({
                message: "User has been removed from the database successfully",
                id: userId,
            });
        } catch (err) {
            next(err);
            return;
        }
    }

    async list(req: Request, res: Response, next: NextFunction) {
        try {
            const users = await this.userServices.list();
            this.logger.info("Users list has been fetched successfully");
            return res.json({ users });
        } catch (err) {
            next(err);
            return;
        }
    }

    async findById(req: Request, res: Response, next: NextFunction) {
        try {
            if (!req.params.id) {
                const err = createHttpError(
                    400,
                    "Required user id is missing in params!"
                );
                throw err;
            }
            const user = await this.userServices.findById(
                Number(req.params.id)
            );
            return res.json({ user });
        } catch (err) {
            next(err);
            return;
        }
    }

    async updateById(
        req: RegisterUserRequest,
        res: Response,
        next: NextFunction
    ) {
        const { firstname, lastname, email, password, role, tenantId } =
            req.body;
        this.logger.debug("Request for updating a user", req.body);
        if (isNaN(Number(req.params.id))) {
            const err = createHttpError(400, "Invalid params id!");
            next(err);
            return;
        }
        try {
            await this.userServices.updateById(Number(req.params.id), {
                firstname,
                lastname,
                email,
                password,
                role,
                tenantId,
            });
            this.logger.info("User has been updated", { id: req.params.id });
            return res.json({
                message: "User has been updated",
                id: req.params.id,
            });
        } catch (err) {
            next(err);
            return;
        }
    }
}

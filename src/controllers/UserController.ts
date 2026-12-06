import type { NextFunction, Request, Response } from "express";
import type { UserServices } from "../services/user.service";
import type { RegisterUserRequest } from "../types/user.types";
import { Roles } from "../constants/index.ts";
import { validationResult } from "express-validator";
import createHttpError from "http-errors";
import type { Logger } from "winston";

export class UserController {
    constructor(
        private userServices: UserServices,
        private logger: Logger
    ) {}
    async create(req: RegisterUserRequest, res: Response, next: NextFunction) {
        try {
            const result = validationResult(req);
            if (!result.isEmpty()) {
                return res
                    .status(400)
                    .json({ errors: result.array({ onlyFirstError: true }) });
            }
            const { firstname, lastname, email, password } = req.body;
            const user = await this.userServices.create({
                firstname,
                lastname,
                email,
                password,
                role: Roles.MANAGER,
            });
            return res.status(201).json({ id: user.id });
        } catch (err) {
            next(err);
            return;
        }
    }

    async delete(req: Request, res: Response, next: NextFunction) {
        try {
            if (!req.params.id) {
                const err = createHttpError(
                    400,
                    "Required user id is missing in params!"
                );
                next(err);
            }

            const deleted_user = await this.userServices.deleteById(
                Number(req.params.id)
            );
            this.logger.info(
                "User has been removed from the databse",
                deleted_user
            );

            return res.json({});
        } catch (err) {
            next(err);
            return;
        }
    }
}

import type { NextFunction, Response } from "express";
import type { UserServices } from "../services/user.service";
import type { RegisterUserRequest } from "../types/user.types";
import { Roles } from "../constants/index.ts";
import { validationResult } from "express-validator";

export class UserController {
    constructor(private userServices: UserServices) {}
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
}

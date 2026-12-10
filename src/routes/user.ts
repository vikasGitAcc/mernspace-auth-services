import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import authenticate from "../middlewares/authenticate.ts";
import { canAccess } from "../middlewares/canAccess.ts";
import { Roles } from "../constants/index.ts";
import RegisterUsersValidation from "../validators/register-validators.ts";
import type { RegisterUserRequest } from "../types/user.types.ts";
import { UserController } from "../controllers/UserController.ts";
import { UserServices } from "../services/user.service.ts";
import { AppDataSource } from "../config/data_source.ts";
import { User } from "../entity/user.entity.ts";
import { logger } from "../config/winston.ts";

const router = Router();

const userRepository = AppDataSource.getRepository(User);
const userServices = new UserServices(userRepository);
const userController = new UserController(userServices, logger);

router.post(
    "/create",
    authenticate,
    canAccess([Roles.ADMIN]),
    RegisterUsersValidation,
    async (req: Request, res: Response, next: NextFunction) =>
        userController.create(req as RegisterUserRequest, res, next)
);

router.get(
    "/",
    authenticate,
    canAccess([Roles.ADMIN]),
    async (req: Request, res: Response, next: NextFunction) =>
        userController.list(req, res, next)
);

router.get(
    "/:id",
    authenticate,
    canAccess([Roles.ADMIN]),
    async (req: Request, res: Response, next: NextFunction) =>
        userController.findById(req, res, next)
);

router.delete(
    "/:id",
    authenticate,
    canAccess([Roles.ADMIN]),
    async (req: Request, res: Response, next: NextFunction) =>
        userController.delete(req, res, next)
);

router.patch(
    "/:id",
    authenticate,
    canAccess([Roles.ADMIN]),
    async (req: Request, res: Response, next: NextFunction) =>
        userController.updateById(req as RegisterUserRequest, res, next)
);

export default router;

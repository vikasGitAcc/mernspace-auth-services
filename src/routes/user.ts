import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import authenticate from "../middlewares/authenticate.ts";
import { canAccess } from "../middlewares/canAccess.ts";
import { Roles } from "../constants/index.ts";
import createUsersValidation from "../validators/register-validators.ts";
import type { RegisterUserRequest } from "../types/user.types.ts";
import { UserController } from "../controllers/UserController.ts";
import { UserServices } from "../services/user.service.ts";
import { AppDataSource } from "../config/data_source.ts";
import { User } from "../entity/user.entity.ts";
import { logger } from "../config/winston.ts";

const router = Router();

const userRepository = AppDataSource.getRepository(User);
const userServices = new UserServices(userRepository);
const userControler = new UserController(userServices, logger);

router.post(
    "/",
    authenticate,
    canAccess([Roles.ADMIN]),
    createUsersValidation,
    async (req: Request, res: Response, next: NextFunction) =>
        userControler.create(req as RegisterUserRequest, res, next)
);

// router.get(
//     "/list",
//     authenticate,
//     canAccess([Roles.ADMIN]),
//     async (req: Request, res: Response, next: NextFunction) =>
//         tenantController.list(req, res, next)
// );

// router.get(
//     "/:id",
//     authenticate,
//     canAccess([Roles.ADMIN]),
//     async (req: Request, res: Response, next: NextFunction) =>
//         tenantController.get(req as GetTenantRequest, res, next)
// );

router.delete(
    "/:id",
    authenticate,
    canAccess([Roles.ADMIN]),
    async (req: Request, res: Response, next: NextFunction) =>
        userControler.delete(req, res, next)
);

export default router;

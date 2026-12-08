import express from "express";
import type { Request, Response, NextFunction } from "express";
import { AuthController } from "../controllers/AuthController.ts";
import { UserServices } from "../services/user.service.ts";
import { AppDataSource } from "../config/data_source.ts";
import { User } from "../entity/user.entity.ts";
import { logger } from "../config/winston.ts";
import registerValidators from "../validators/register-validators.ts";
import loginValidators from "../validators/login-validators.ts";
import { TokenService } from "../services/token.service.ts";
import { RefreshToken } from "../entity/refreshToken.entity.ts";
import { CredentialService } from "../services/credentials.service.ts";
import authenticate from "../middlewares/authenticate.ts";
import type { AuthRequest } from "../types/user.types.ts";
import validateRefreshToken from "../middlewares/validateRefreshToken.ts";
import type { RefreshAuthRequest } from "../types/user.types.ts";
import authenticateRefreshToken from "../middlewares/authenticateRefreshToken.ts";
import { Tenant } from "../entity/tenant.entity.ts";

const router = express.Router();
const userRespository = AppDataSource.getRepository(User);
const refreshTokenRepo = AppDataSource.getRepository(RefreshToken);
const tenantRepository = AppDataSource.getRepository(Tenant);
const userService = new UserServices(userRespository, tenantRepository);
const tokenService = new TokenService(refreshTokenRepo);
const credentialService = new CredentialService();
const authController = new AuthController(
    userService,
    logger,
    tokenService,
    credentialService
);

router.post(
    "/register",
    registerValidators,
    (req: Request, res: Response, next: NextFunction) =>
        authController.register(req, res, next)
);

router.post(
    "/login",
    loginValidators,
    (req: Request, res: Response, next: NextFunction) =>
        authController.login(req, res, next)
);

router.get("/self", authenticate, (req: Request, res: Response) =>
    authController.self(req as AuthRequest, res)
);

router.post(
    "/refresh",
    validateRefreshToken,
    (req: Request, res: Response, next: NextFunction) =>
        authController.refresh(req as RefreshAuthRequest, res, next)
);

router.post(
    "/logout",
    authenticate,
    authenticateRefreshToken,
    (req: Request, res: Response, next: NextFunction) =>
        authController.logout(req as RefreshAuthRequest, res, next)
);

export default router;

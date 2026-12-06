import type { Response, NextFunction } from "express";
import type { AuthRequest, RefreshAuthRequest } from "../types/user.types.ts";
import type {
    LoginUserRequest,
    RegisterUserRequest,
} from "../types/user.types.ts";
import type { UserServices } from "../services/user.service.ts";
import type { Logger } from "winston";
import { validationResult } from "express-validator";
import type { TokenService } from "../services/token.service.ts";
import type { CredentialService } from "../services/credentials.service.ts";
import createHttpError from "http-errors";
import { Roles } from "../constants/index.ts";

export class AuthController {
    private userService: UserServices;
    constructor(
        service: UserServices,
        private logger: Logger,
        private tokenService: TokenService,
        private credentialService: CredentialService
    ) {
        this.userService = service;
    }
    async register(
        req: RegisterUserRequest,
        res: Response,
        next: NextFunction
    ) {
        const { firstname, lastname, email, password } = req.body;

        this.logger.debug("Request for user registration received", {
            firstname,
            lastname,
            email,
            password: "*******",
        });

        const result = validationResult(req);

        if (!result.isEmpty()) {
            return res
                .status(400)
                .json({ errors: result.array({ onlyFirstError: true }) });
        }

        try {
            const userData = await this.userService.create({
                firstname,
                lastname,
                email,
                password,
                role: Roles.CUSTOMER,
            });

            this.logger.info("User has been registered successfully", {
                user_id: userData.id,
            });

            const payload = {
                sub: String(userData.id),
                role: userData.role,
            };

            const newRefreshToken =
                await this.tokenService.persistRefreshToken(userData);

            const accessToken = this.tokenService.generateAccessToken(payload);

            const refreshToken = this.tokenService.generateRefreshToken(
                payload,
                newRefreshToken.id
            );

            res.cookie("accessToken", accessToken, {
                domain: "localhost",
                httpOnly: true,
                sameSite: "strict",
                maxAge: 60 * 60 * 1000, // 1 hour
            });
            res.cookie("refreshToken", refreshToken, {
                domain: "localhost",
                httpOnly: true,
                sameSite: "strict",
                maxAge: 365 * 24 * 60 * 60 * 1000, // 1 Year
            });

            return res.status(201).json({ id: userData.id });
        } catch (err) {
            next(err);
            return;
        }
    }

    async login(req: LoginUserRequest, res: Response, next: NextFunction) {
        const { email, password } = req.body;

        this.logger.info("Login request received", {
            email,
            password: "*******",
        });

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res
                .status(400)
                .json({ errors: errors.array({ onlyFirstError: true }) });
        }

        try {
            const user = await this.userService.findByEmail(email);
            await this.credentialService.comparePassword(
                password,
                user.password
            );

            const payload = {
                sub: String(user.id),
                role: user.role,
            };

            const newRefreshToken =
                await this.tokenService.persistRefreshToken(user);
            const accessToken = this.tokenService.generateAccessToken(payload);
            const refreshToken = this.tokenService.generateRefreshToken(
                payload,
                newRefreshToken.id
            );

            res.cookie("accessToken", accessToken, {
                domain: "localhost",
                httpOnly: true,
                sameSite: "strict",
                maxAge: 60 * 60 * 1000, // 1 hour
            });

            res.cookie("refreshToken", refreshToken, {
                domain: "localhost",
                httpOnly: true,
                sameSite: "strict",
                maxAge: 365 * 24 * 60 * 60 * 1000, // 1 Year
            });

            return res.status(200).json({ id: user.id });
        } catch (err) {
            next(err);
            return;
        }
    }

    async self(req: AuthRequest, res: Response) {
        const user = await this.userService.findById(Number(req.auth.sub));
        return res.json({ ...user });
    }

    async refresh(req: RefreshAuthRequest, res: Response, next: NextFunction) {
        try {
            const payload = {
                sub: req.auth.sub,
                role: req.auth.role,
            };

            const accessToken = this.tokenService.generateAccessToken(payload);

            const user = await this.userService.findById(Number(req.auth.sub));
            if (!user) {
                const err = createHttpError(400, "User not found!");
                next(err);
                return;
            }

            const newRefreshToken =
                await this.tokenService.persistRefreshToken(user);

            await this.tokenService.deletePersistedRefreshToken(
                Number(req.auth.jti)
            );

            const refreshToken = this.tokenService.generateRefreshToken(
                payload,
                newRefreshToken.id
            );

            res.cookie("accessToken", accessToken, {
                domain: "localhost",
                httpOnly: true,
                sameSite: "strict",
                maxAge: 60 * 60 * 1000, // 1 hour
            });
            res.cookie("refreshToken", refreshToken, {
                domain: "localhost",
                httpOnly: true,
                sameSite: "strict",
                maxAge: 365 * 24 * 60 * 60 * 1000, // 1 Year
            });

            return res.status(200).json({ id: req.auth.sub });
        } catch (err) {
            next(err);
            return;
        }
    }

    async logout(req: RefreshAuthRequest, res: Response, next: NextFunction) {
        try {
            await this.tokenService.deletePersistedRefreshToken(
                Number(req.auth.jti)
            );
            this.logger.info("User has been logged out successfully ", {
                id: req.auth.sub,
            });
            this.logger.info(
                "Refresh token has been removed from the database",
                { token_id: req.auth.jti }
            );

            res.clearCookie("accessToken");
            res.clearCookie("refreshToken");
            return res.json({ token_id: Number(req.auth.jti) });
        } catch (err) {
            next(err);
            return;
        }
    }
}

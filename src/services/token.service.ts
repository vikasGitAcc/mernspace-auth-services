import jwt, { type JwtPayload } from "jsonwebtoken";
import { Config } from "../config/config.ts";
import type { RefreshToken } from "../entity/refreshToken.entity.ts";
import type { User } from "../entity/user.entity.ts";
import type { Repository } from "typeorm";
import createHttpError from "http-errors";

export class TokenService {
    constructor(private readonly refreshTokenRepo: Repository<RefreshToken>) {}
    generateAccessToken(payload: JwtPayload) {
        if (!Config.PRIVATE_KEY) {
            const err = createHttpError(500, "Private key is not set");
            throw err;
        }

        const privateKey = Config.PRIVATE_KEY.replaceAll(String.raw`\n`, "\n");
        console.log(privateKey);

        const accessToken = jwt.sign(payload, privateKey, {
            algorithm: "RS256",
            expiresIn: "1h",
            issuer: "auth_service",
        });

        return accessToken;
    }

    generateRefreshToken(payload: JwtPayload, tokenId: number) {
        const refreshToken = jwt.sign(payload, Config.REFRESH_TOKEN_SECRET!, {
            algorithm: "HS256",
            expiresIn: "1y",
            issuer: "auth_service",
            jwtid: String(tokenId),
        });

        return refreshToken;
    }

    async persistRefreshToken(user: User) {
        const ms_expiry_period = 1000 * 60 * 60 * 24 * 365; //1y
        const newRefreshToken = await this.refreshTokenRepo.save({
            user: user,
            expiresAt: new Date(Date.now() + ms_expiry_period),
        });

        return newRefreshToken;
    }

    async deletePersistedRefreshToken(tokenId: number) {
        return await this.refreshTokenRepo.delete({ id: tokenId });
    }
}

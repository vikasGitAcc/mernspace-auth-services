import { expressjwt } from "express-jwt";
import { Config } from "../config/config.ts";
import type { Request } from "express-jwt";
import type { authCookie } from "../types/user.types.ts";
import type { tokenPayload } from "../types/user.types.ts";
import { AppDataSource } from "../config/data_source.ts";
import { RefreshToken } from "../entity/refreshToken.entity.ts";
import { logger } from "../config/winston.ts";

export default expressjwt({
    secret: Config.REFRESH_TOKEN_SECRET!,
    algorithms: ["HS256"],
    getToken(req: Request) {
        const { refreshToken } = req.cookies as authCookie;
        return refreshToken;
    },
    async isRevoked(req: Request, token) {
        try {
            const refreshTokenRepo = AppDataSource.getRepository(RefreshToken);
            const refreshToken = await refreshTokenRepo.findOne({
                where: {
                    id: Number((token?.payload as tokenPayload).jti),
                    user: {
                        id: Number((token?.payload as tokenPayload).sub),
                    },
                },
            });

            return refreshToken === null;
        } catch (err) {
            logger.error("Error while validating refresh token", {
                id: (token?.payload as tokenPayload).jti,
                Error: err,
            });
        }

        return true;
    },
});

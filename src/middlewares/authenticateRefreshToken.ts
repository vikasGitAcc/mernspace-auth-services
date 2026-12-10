import { expressjwt } from "express-jwt";
import { Config } from "../config/config.ts";
import type { Request } from "express-jwt";
import type { authCookie } from "../types/user.types.ts";

export default expressjwt({
    secret: Config.REFRESH_TOKEN_SECRET!,
    algorithms: ["HS256"],
    getToken(req: Request) {
        const { refreshToken } = req.cookies as authCookie;
        return refreshToken;
    },
});

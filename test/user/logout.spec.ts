import type { DataSource } from "typeorm";
import request from "supertest";
import { app } from "../../src/app";
import { createJWKSMock } from "mock-jwks";
import jwt from "jsonwebtoken";
import { Config } from "../../src/config/config";
import { RefreshToken } from "../../src/entity/refreshToken.entity";
import { User } from "../../src/entity/user.entity";
import { Roles } from "../../src/constants";
import { AppDataSource } from "../../src/config/data_source";
import {
    describe,
    expect,
    it,
    beforeAll,
    afterAll,
    beforeEach,
    afterEach,
} from "@jest/globals";

describe("POST /auth/logout", () => {
    let connection: DataSource;
    let jwks: ReturnType<typeof createJWKSMock>;
    let stopJwks: () => void;

    beforeAll(async () => {
        connection = await AppDataSource.initialize();
        jwks = createJWKSMock("http://localhost:5501");
    });

    beforeEach(async () => {
        stopJwks = jwks.start();
        await connection.dropDatabase();
        await connection.synchronize();
    });

    afterEach(() => {
        stopJwks();
    });

    afterAll(async () => {
        await connection.destroy();
    });

    describe("Given all fields", () => {
        it("should return status code 200 on user's successful logout", async () => {
            const userRepository = connection.getRepository(User);
            const user = await userRepository.save({
                firstname: "vikas",
                lastname: "singh",
                email: "vikas@spec.space",
                password: "space123",
                role: Roles.CUSTOMER,
            });

            const payload = {
                sub: "1",
            };

            const ms_expiry = 1000 * 60 * 60 * 60 * 24 * 365;
            const refreshTokenRepository =
                connection.getRepository(RefreshToken);
            const persistedRefreshToken = await refreshTokenRepository.save({
                user: user,
                expiresAt: new Date(Date.now() + ms_expiry),
            });

            const accessToken = jwks.token({ id: String(user.id) });
            const refreshToken = jwt.sign(
                payload,
                Config.REFRESH_TOKEN_SECRET!,
                {
                    algorithm: "HS256",
                    expiresIn: "1y",
                    jwtid: String(persistedRefreshToken.id),
                }
            );

            const res = await request(app)
                .post("/auth/logout")
                .set("Cookie", [
                    `accessToken=${accessToken}`,
                    `refreshToken=${refreshToken}`,
                ]);

            expect(res.statusCode).toBe(200);
        });

        it("should return the deleted token id in the response", async () => {
            const userRepository = connection.getRepository(User);
            const user = await userRepository.save({
                firstname: "vikas",
                lastname: "singh",
                email: "vikas@spec.space",
                password: "space123",
                role: Roles.CUSTOMER,
            });

            const payload = {
                sub: "1",
            };

            const ms_expiry = 1000 * 60 * 60 * 60 * 24 * 365;
            const refreshTokenRepository =
                connection.getRepository(RefreshToken);
            const persistedRefreshToken = await refreshTokenRepository.save({
                user: user,
                expiresAt: new Date(Date.now() + ms_expiry),
            });

            const accessToken = jwks.token({ id: String(user.id) });
            const refreshToken = jwt.sign(
                payload,
                Config.REFRESH_TOKEN_SECRET!,
                {
                    algorithm: "HS256",
                    expiresIn: "1y",
                    jwtid: String(persistedRefreshToken.id),
                }
            );

            const res = await request(app)
                .post("/auth/logout")
                .set("Cookie", [
                    `accessToken=${accessToken}`,
                    `refreshToken=${refreshToken}`,
                ]);

            expect((res.body as { token_id: number }).token_id).toBe(
                persistedRefreshToken.id
            );
        });
    });

    describe("Missing credentials!", () => {
        it("should return the status code 401 if token is missing", async () => {
            const res = await request(app).post("/auth/logout");
            expect(res.statusCode).toBe(401);
        });
    });
});

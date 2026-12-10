import request from "supertest";
import { app } from "../../src/app";
import type { DataSource } from "typeorm";
import jwt from "jsonwebtoken";
import { User } from "../../src/entity/user.entity";
import { Roles } from "../../src/constants";
import { RefreshToken } from "../../src/entity/refreshToken.entity";
import { Config } from "../../src/config/config";
import { isJWT } from "../utils/truncate.tuils";
import { AppDataSource } from "../../src/config/data_source";
import {
    describe,
    expect,
    it,
    beforeAll,
    afterAll,
    beforeEach,
} from "@jest/globals";

describe("POST /auth/refresh", () => {
    let connection: DataSource;

    beforeAll(async () => {
        connection = await AppDataSource.initialize();
    });

    beforeEach(async () => {
        await connection.dropDatabase();
        await connection.synchronize();
    });

    afterAll(async () => {
        await connection.destroy();
    });

    describe("Given all fields", () => {
        it("should return the status code 200", async () => {
            const userRepo = connection.getRepository(User);
            const user = await userRepo.save({
                firstname: "vikas",
                lastname: "singh",
                email: "vikas@spec.space",
                password: "password",
                role: Roles.CUSTOMER,
            });

            const payload = {
                sub: String(user.id),
                role: user.role,
            };

            const ms_token_expiry = 1000 * 60 * 60 * 24 * 365;
            const refreshTokenRepo = connection.getRepository(RefreshToken);
            const persistRefreshToken = await refreshTokenRepo.save({
                user: user,
                expiresAt: new Date(Date.now() + ms_token_expiry),
            });

            const refreshToken = jwt.sign(
                payload,
                Config.REFRESH_TOKEN_SECRET!,
                {
                    jwtid: String(persistRefreshToken.id),
                    algorithm: "HS256",
                    expiresIn: "1y",
                }
            );

            const res = await request(app)
                .post("/auth/refresh")
                .set("Cookie", [`refreshToken=${refreshToken}`]);
            expect(res.statusCode).toBe(200);
        });

        it("should return the new access token and refresh token", async () => {
            const userRepo = connection.getRepository(User);
            const user = await userRepo.save({
                firstname: "vikas",
                lastname: "singh",
                email: "vikas@spec.space",
                password: "password",
                role: Roles.CUSTOMER,
            });

            const payload = {
                sub: String(user.id),
                role: user.role,
            };

            const ms_token_expiry = 1000 * 60 * 60 * 24 * 365;
            const refreshTokenRepo = connection.getRepository(RefreshToken);
            const persistRefreshToken = await refreshTokenRepo.save({
                user: user,
                expiresAt: new Date(Date.now() + ms_token_expiry),
            });

            const refreshToken = jwt.sign(
                payload,
                Config.REFRESH_TOKEN_SECRET!,
                {
                    jwtid: String(persistRefreshToken.id),
                    algorithm: "HS256",
                    expiresIn: "1y",
                }
            );

            const response = await request(app)
                .post("/auth/refresh")
                .set("Cookie", [`refreshToken=${refreshToken}`]);

            let newAccessToken = null;
            let newRefreshToken = null;

            interface Headers {
                "set-cookie"?: string[];
            }

            const cookies = (response.headers as Headers)["set-cookie"] || [];
            cookies.forEach((cookie: string) => {
                if (cookie.startsWith("accessToken=")) {
                    newAccessToken = cookie.split(";")[0]?.split("=")[1];
                }
                if (cookie.startsWith("refreshToken=")) {
                    newRefreshToken = cookie.split(";")[0]?.split("=")[1];
                }
            });

            expect(newAccessToken).not.toBeNull();
            expect(refreshToken).not.toBeNull();

            expect(isJWT(newAccessToken)).toBeTruthy();
            expect(isJWT(newRefreshToken)).toBeTruthy();
        });

        it("should delete the old record of refresh token in the database", async () => {
            const userRepo = connection.getRepository(User);
            const user = await userRepo.save({
                firstname: "vikas",
                lastname: "singh",
                email: "vikas@spec.space",
                password: "password",
                role: Roles.CUSTOMER,
            });

            const payload = {
                sub: String(user.id),
                role: user.role,
            };

            const ms_token_expiry = 1000 * 60 * 60 * 24 * 365;
            const refreshTokenRepo = connection.getRepository(RefreshToken);
            const persistRefreshToken = await refreshTokenRepo.save({
                user: user,
                expiresAt: new Date(Date.now() + ms_token_expiry),
            });

            const refreshToken = jwt.sign(
                payload,
                Config.REFRESH_TOKEN_SECRET!,
                {
                    jwtid: String(persistRefreshToken.id),
                    algorithm: "HS256",
                    expiresIn: "1y",
                }
            );

            await request(app)
                .post("/auth/refresh")
                .set("Cookie", [`refreshToken=${refreshToken}`]);

            const record = await refreshTokenRepo.find();
            expect(record).not.toContainEqual(
                expect.objectContaining({
                    id: persistRefreshToken.id,
                })
            );
        });
    });

    describe("Missing fields!", () => {
        it("should return the status code 401 if token is invalid or missing", async () => {
            const refreshToken = jwt.sign({ id: 1 }, "dsadas", {
                expiresIn: "1y",
            });

            const response = await request(app).post("/auth/refresh");
            const res2 = await request(app)
                .post("/auth/refresh")
                .set("Cookie", [`refreshToken=${refreshToken}`]);

            expect(response.statusCode).toBe(401);
            expect(res2.statusCode).toBe(401);
        });
    });
});

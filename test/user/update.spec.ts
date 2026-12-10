import type { DataSource } from "typeorm";
import { AppDataSource } from "../../src/config/data_source.ts";
import { createJWKSMock } from "mock-jwks";
import { TestUserData } from "../utils/index.ts";
import { createUser } from "../utils/create.ts";
import { httpCall } from "../utils/htttpCall.ts";
import {
    RequestTypes,
    type ReturnIdResponse,
} from "../../src/types/user.types.ts";
import { Roles } from "../../src/constants/index.ts";
import {
    describe,
    expect,
    it,
    beforeAll,
    afterAll,
    beforeEach,
    afterEach,
} from "@jest/globals";

describe("PATCH /users/:id", () => {
    let connection: DataSource;
    let jwks: ReturnType<typeof createJWKSMock>;
    let stopMock: () => void;

    beforeAll(async () => {
        connection = await AppDataSource.initialize();
        jwks = createJWKSMock("http://localhost:5501");
    });

    beforeEach(async () => {
        stopMock = jwks.start();
        await connection.dropDatabase();
        await connection.synchronize();
    });

    afterEach(() => {
        stopMock();
    });

    afterAll(async () => {
        await connection.destroy();
    });

    describe("Given all fields", () => {
        it("should return 200 in the response", async () => {
            const userData = { ...TestUserData, role: Roles.CUSTOMER };
            const user = await createUser(userData, connection);

            const updateUserData = {
                ...TestUserData,
                firstname: "sumit",
                email: "sumit@spec.space",
            };

            const adminToken = jwks.token({
                id: user.id,
                role: Roles.ADMIN,
            });

            const res = await httpCall(
                RequestTypes.PATCH,
                `/users/${user.id}`,
                updateUserData,
                adminToken
            );

            expect(res.statusCode).toBe(200);
        });

        it("should return the id of the updated user in response", async () => {
            const userData = { ...TestUserData, role: Roles.CUSTOMER };
            const user = await createUser(userData, connection);

            const updateUserData = {
                ...TestUserData,
                firstname: "sumit",
                email: "sumit@spec.space",
            };

            const adminToken = jwks.token({
                id: user.id,
                role: Roles.ADMIN,
            });

            const res = await httpCall(
                RequestTypes.PATCH,
                `/users/${user.id}`,
                updateUserData,
                adminToken
            );

            expect(res.statusCode).toBe(200);

            expect(res.body).toHaveProperty("id");
            expect((res.body as ReturnIdResponse).id).toBeDefined();
        });
    });

    describe("Given missing fields", () => {
        it("should return 401 if authentication fails", async () => {
            const res = await httpCall(RequestTypes.PATCH, `/tenant/123`);

            expect(res.statusCode).toBe(401);
        });

        it("should return 403 if authorization fails", async () => {
            const updateUserData = {
                ...TestUserData,
                firstname: "sumit",
                email: "sumit@spec.space",
            };

            const adminToken = jwks.token({
                id: 123,
                role: Roles.CUSTOMER,
            });

            const res = await httpCall(
                RequestTypes.PATCH,
                `/tenant/123`,
                updateUserData,
                adminToken
            );
            expect(res.statusCode).toBe(403);
        });
    });
});

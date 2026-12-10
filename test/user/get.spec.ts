import type { DataSource } from "typeorm";
import { AppDataSource } from "../../src/config/data_source.ts";
import { createJWKSMock } from "mock-jwks";
import { Roles } from "../../src/constants/index.ts";
import {
    RequestTypes,
    type FindUserResponse,
} from "../../src/types/user.types.ts";
import { TestTenantData, TestUserData } from "../utils/index.ts";
import { createTenant, createUser } from "../utils/create.ts";
import { httpCall } from "../utils/htttpCall.ts";
import {
    describe,
    expect,
    it,
    beforeAll,
    afterAll,
    beforeEach,
    afterEach,
} from "@jest/globals";

describe("GET /users/:id", () => {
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
            const tenantData = {
                ...TestTenantData,
                name: "lakhnpal",
            };

            const adminToken = jwks.token({
                sub: "1",
                role: Roles.ADMIN,
            });

            const tenant = await createTenant(tenantData, connection);

            const userData = {
                ...TestUserData,
                role: Roles.MANAGER,
                tenantId: tenant.id,
            };

            const user = await createUser(userData, connection);

            const res = await httpCall(
                RequestTypes.GET,
                `/users/${user.id}`,
                null,
                adminToken
            );

            expect(res.statusCode).toBe(200);
        });

        it("should return the requested user in the response", async () => {
            const tenantData = {
                name: "Lakhnpal",
                ...TestTenantData,
            };

            const adminToken = jwks.token({
                sub: "1",
                role: Roles.ADMIN,
            });

            const tenant = await createTenant(tenantData, connection);

            const userData = {
                ...TestUserData,
                role: Roles.MANAGER,
                tenantId: tenant.id,
            };

            const user = await createUser(userData, connection);

            const res = await httpCall(
                RequestTypes.GET,
                `/users/${user.id}`,
                null,
                adminToken
            );

            expect((res.body as FindUserResponse).user.id).toBe(user.id);
        });
    });

    describe("Given missing fields", () => {
        it("should return 401 if user is not authenticated", async () => {
            const res = await httpCall(RequestTypes.GET, `/users/1`, null);
            expect(res.statusCode).toBe(401);
        });

        it("should return 403 if user is not authorized", async () => {
            const customerToken = jwks.token({
                sub: "1",
                role: Roles.CUSTOMER,
            });

            const res = await httpCall(
                RequestTypes.GET,
                `/users/1`,
                null,
                customerToken
            );

            expect(res.statusCode).toBe(403);
        });
    });
});

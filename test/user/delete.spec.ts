import type { DataSource } from "typeorm";
import { AppDataSource } from "../../src/config/data_source.ts";
import { createJWKSMock } from "mock-jwks";
import { Roles } from "../../src/constants/index.ts";
import {
    RequestTypes,
    type ReturnIdResponse,
} from "../../src/types/user.types.ts";
import { TestTenantData, TestUserData } from "../utils/index.ts";
import { createTenant, createUser } from "../utils/create.ts";
import { httpCall } from "../utils/htttpCall.ts";
import { getAllUsers } from "../utils/get.ts";
import {
    describe,
    expect,
    it,
    beforeAll,
    afterAll,
    beforeEach,
    afterEach,
} from "@jest/globals";

describe("delete /users/:id", () => {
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
        it("should return the status code 200", async () => {
            const adminToken = jwks.token({
                sub: "1",
                role: Roles.ADMIN,
            });

            const userData = { ...TestUserData, role: Roles.CUSTOMER };

            const user = await createUser(userData, connection);

            const res = await httpCall(
                RequestTypes.DELETE,
                `/users/${user.id}`,
                null,
                adminToken
            );

            expect(res.statusCode).toBe(200);
        });

        it("should remove the manager from the database", async () => {
            const tenantData = { ...TestTenantData, name: "LakhanPal" };

            const adminToken = jwks.token({
                sub: "1",
                role: Roles.ADMIN,
            });

            const tenant = await createTenant(tenantData, connection);

            const userData = {
                ...TestUserData,
                email: "vikas@spec.space",
                role: Roles.MANAGER,
                tenantId: tenant.id,
            };

            const user = await httpCall(
                RequestTypes.POST,
                "/users/create",
                userData,
                adminToken
            );

            const users = await getAllUsers(connection);
            expect(users).not.toHaveLength(0);
            expect(users[0]?.role).toBe(Roles.MANAGER);

            await httpCall(
                RequestTypes.DELETE,
                `/users/${(user.body as ReturnIdResponse).id}`,
                null,
                adminToken
            );

            const no_users = await getAllUsers(connection);
            expect(no_users).toHaveLength(0);
        });
    });

    describe("Given missing fields", () => {
        it("should return 401 if user is not authenticated", async () => {
            const res = await httpCall(RequestTypes.DELETE, "/users/123");
            expect(res.statusCode).toBe(401);
        });

        it("should return 403 if user is not authorized", async () => {
            const customerToken = jwks.token({
                sub: "1",
                role: Roles.CUSTOMER,
            });

            const res = await httpCall(
                RequestTypes.DELETE,
                "/users/123",
                null,
                customerToken
            );

            expect(res.statusCode).toBe(403);
        });
    });
});

import type { DataSource } from "typeorm";
import { AppDataSource } from "../../src/config/data_source.ts";
import { createJWKSMock } from "mock-jwks";
import { Roles } from "../../src/constants/index.ts";
import {
    RequestTypes,
    type UsersListResponse,
} from "../../src/types/user.types.ts";
import { httpCall } from "../utils/htttpCall.ts";
import { TestTenantData, TestUserData } from "../utils/index.ts";
import { createTenant } from "../utils/create.ts";
import {
    describe,
    expect,
    it,
    beforeAll,
    afterAll,
    beforeEach,
    afterEach,
} from "@jest/globals";

describe("GET /users", () => {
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

            const res = await httpCall(
                RequestTypes.GET,
                "/users/",
                null,
                adminToken
            );

            expect(res.statusCode).toBe(200);
        });

        it("should return the list of tenants", async () => {
            const tenantData = {
                ...TestTenantData,
                name: "Lakhanpal",
            };

            const tenant = await createTenant(tenantData, connection);

            const adminToken = jwks.token({
                sub: "1",
                role: Roles.ADMIN,
            });

            const manager1 = {
                ...TestUserData,
                role: Roles.MANAGER,
                tenantId: tenant.id,
            };

            const manager2 = {
                ...TestUserData,
                email: "dhyan@spec.space",
                role: Roles.MANAGER,
                tenantId: tenant.id,
            };

            await httpCall(
                RequestTypes.POST,
                "/users/create",
                manager1,
                adminToken
            );
            await httpCall(
                RequestTypes.POST,
                "/users/create",
                manager2,
                adminToken
            );

            const res = await httpCall(
                RequestTypes.GET,
                "/users",
                null,
                adminToken
            );

            expect((res.body as UsersListResponse).users).toHaveLength(2);
        });
    });

    describe("Given missing fields", () => {
        it("should return 401 if user is not authenticated", async () => {
            const res = await httpCall(RequestTypes.GET, "/users");
            expect(res.statusCode).toBe(401);
        });

        it("should return 403 if user is not authorized", async () => {
            const customerToken = jwks.token({
                sub: "1",
                role: Roles.CUSTOMER,
            });

            const res = await httpCall(
                RequestTypes.POST,
                "/users/create",
                null,
                customerToken
            );

            expect(res.statusCode).toBe(403);
        });
    });
});

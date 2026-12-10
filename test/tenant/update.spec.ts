import type { DataSource } from "typeorm";
import { AppDataSource } from "../../src/config/data_source.ts";
import { createJWKSMock } from "mock-jwks";
import { TestTenantData } from "../utils/index.ts";
import { createTenant } from "../utils/create.ts";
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

describe("PATCH /tenant/:id", () => {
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
            const tenantData = { ...TestTenantData, name: "Lakhnpal" };
            const tenant = await createTenant(tenantData, connection);

            const updateTenantData = {
                name: "Bikaner",
                address: "Pehowa chowk, Kaithal, Haryana",
            };

            const adminToken = jwks.token({
                id: tenant.id,
                role: Roles.ADMIN,
            });

            const res = await httpCall(
                RequestTypes.PATCH,
                `/tenant/${tenant.id}`,
                updateTenantData,
                adminToken
            );

            expect(res.statusCode).toBe(200);
        });

        it("should return the id of the updated tenant in response", async () => {
            const tenantData = { ...TestTenantData, name: "Lakhnpal" };
            const tenant = await createTenant(tenantData, connection);

            const updateTenantData = {
                name: "Bikaner",
                address: "Pehowa chowk, Kaithal, Haryana",
            };

            const adminToken = jwks.token({
                id: tenant.id,
                role: Roles.ADMIN,
            });

            const res = await httpCall(
                RequestTypes.PATCH,
                `/tenant/${tenant.id}`,
                updateTenantData,
                adminToken
            );

            expect(res.body).toHaveProperty("id");
            expect((res.body as ReturnIdResponse).id).toBeDefined();
        });
    });

    describe("Given missing fields", () => {
        it("should return 401 if authentication fails", async () => {
            const tenantData = { ...TestTenantData, name: "Lakhnpal" };
            const tenant = await createTenant(tenantData, connection);

            const updateTenantData = {
                name: "Bikaner",
                address: "Pehowa chowk, Kaithal, Haryana",
            };

            const res = await httpCall(
                RequestTypes.PATCH,
                `/tenant/${tenant.id}`,
                updateTenantData
            );

            expect(res.statusCode).toBe(401);
        });

        it("should return 403 if authorization fails", async () => {
            const tenantData = { ...TestTenantData, name: "Lakhnpal" };
            const tenant = await createTenant(tenantData, connection);

            const updateTenantData = {
                name: "Bikaner",
                address: "Pehowa chowk, Kaithal, Haryana",
            };

            const adminToken = jwks.token({
                id: tenant.id,
                role: Roles.CUSTOMER,
            });

            const res = await httpCall(
                RequestTypes.PATCH,
                `/tenant/${tenant.id}`,
                updateTenantData,
                adminToken
            );
            expect(res.statusCode).toBe(403);
        });
    });
});

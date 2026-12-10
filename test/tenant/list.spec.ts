import type { DataSource } from "typeorm";
import request from "supertest";
import { app } from "../../src/app.ts";
import { AppDataSource } from "../../src/config/data_source.ts";
import { Tenant } from "../../src/entity/tenant.entity.ts";
import { createJWKSMock } from "mock-jwks";
import { Roles } from "../../src/constants/index.ts";
import type { TenantListResponse } from "../../src/types/tenant.types.ts";
import {
    describe,
    expect,
    it,
    beforeAll,
    afterAll,
    beforeEach,
    afterEach,
} from "@jest/globals";

describe("GET /tenant/list", () => {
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

            const res = await request(app)
                .get("/tenant/list")
                .set("Cookie", [`accessToken=${adminToken};`]);

            expect(res.statusCode).toBe(200);
        });

        it("should return the list of tenants", async () => {
            const tenant1 = {
                name: "Tenant_1",
                address: "Tenant_1 address",
            };

            const tenant2 = {
                name: "Tenant_2",
                address: "Tenant_2 address",
            };

            const adminToken = jwks.token({
                sub: "1",
                role: Roles.ADMIN,
            });

            await request(app)
                .post("/tenant")
                .set("Cookie", [`accessToken=${adminToken};`])
                .send(tenant1);

            await request(app)
                .post("/tenant")
                .set("Cookie", [`accessToken=${adminToken};`])
                .send(tenant2);

            const tenantRepository = connection.getRepository(Tenant);
            const tenants = await tenantRepository.find();

            expect(tenants).toHaveLength(2);

            const res = await request(app)
                .get("/tenant/list")
                .set("Cookie", [`accessToken=${adminToken};`]);

            expect((res.body as TenantListResponse).tenants).toHaveLength(
                tenants.length
            );
        });
    });

    describe("Given missing fields", () => {
        it("should return 401 if tenant is not authenticated", async () => {
            const res = await request(app).get("/tenant/list");
            expect(res.statusCode).toBe(401);
        });

        it("should return 403 if tenant is not authorized", async () => {
            const customerToken = jwks.token({
                sub: "1",
                role: Roles.CUSTOMER,
            });

            const res = await request(app)
                .get("/tenant/list")
                .set("Cookie", [`accessToken=${customerToken};`]);

            expect(res.statusCode).toBe(403);
        });
    });
});

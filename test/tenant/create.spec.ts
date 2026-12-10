import type { DataSource } from "typeorm";
import request from "supertest";
import { app } from "../../src/app.ts";
import { AppDataSource } from "../../src/config/data_source.ts";
import { Tenant } from "../../src/entity/tenant.entity.ts";
import { createJWKSMock } from "mock-jwks";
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

describe("POST /tenant/create", () => {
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
        it("should return the status code 201", async () => {
            const tenantData = {
                name: "Tenant name",
                address: "Tenant address",
            };

            const adminToken = jwks.token({
                sub: "1",
                role: Roles.ADMIN,
            });

            const res = await request(app)
                .post("/tenant/create")
                .set("Cookie", [`accessToken=${adminToken};`])
                .send(tenantData);
            expect(res.statusCode).toBe(201);
        });

        it("should persist the tenant in the database", async () => {
            const tenantData = {
                name: "Tenant name",
                address: "Tenant address",
            };

            const adminToken = jwks.token({
                sub: "1",
                role: Roles.ADMIN,
            });

            await request(app)
                .post("/tenant/create")
                .set("Cookie", [`accessToken=${adminToken};`])
                .send(tenantData);

            const tenantRepository = connection.getRepository(Tenant);
            const tenants = await tenantRepository.find();

            expect(tenants).toHaveLength(1);
            expect(tenants[0]?.name).toBe(tenantData.name.trim().toLowerCase());
            expect(tenants[0]?.address).toBe(
                tenantData.address.trim().toLowerCase()
            );
        });
    });

    describe("Given missing fields", () => {
        it("should return 401 if user is not authenticated", async () => {
            const tenantData = {
                name: "Tenant name",
                address: "Tenant address",
            };
            const res = await request(app)
                .post("/tenant/create")
                .send(tenantData);
            expect(res.statusCode).toBe(401);

            const tenantRepository = connection.getRepository(Tenant);
            const tenants = await tenantRepository.find();

            expect(tenants).toHaveLength(0);
        });

        it("should return 403 if user is not authorized", async () => {
            const tenantData = {
                name: "Tenant name",
                address: "Tenant address",
            };

            const managerToken = jwks.token({
                sub: "1",
                role: Roles.MANAGER,
            });

            const res = await request(app)
                .post("/tenant/create")
                .set("Cookie", [`accessToken=${managerToken};`])
                .send(tenantData);

            expect(res.statusCode).toBe(403);

            const tenantRepository = connection.getRepository(Tenant);
            const tenants = await tenantRepository.find();

            expect(tenants).toHaveLength(0);
        });
    });
});

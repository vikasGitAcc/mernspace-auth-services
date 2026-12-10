import type { DataSource } from "typeorm";
import request from "supertest";
import { app } from "../../src/app.ts";
import { AppDataSource } from "../../src/config/data_source.ts";
import { createJWKSMock } from "mock-jwks";
import { Roles } from "../../src/constants/index.ts";
import type {
    CreateTenantResponse,
    GetTenantResponse,
} from "../../src/types/tenant.types.ts";
import {
    describe,
    expect,
    it,
    beforeAll,
    afterAll,
    beforeEach,
    afterEach,
} from "@jest/globals";

describe("GET /tenant/:id", () => {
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
            const tenant1 = {
                name: "tenant_1",
                address: "address_1",
            };

            const adminToken = jwks.token({
                sub: "1",
                role: Roles.ADMIN,
            });

            const result = await request(app)
                .post("/tenant/create")
                .set("Cookie", [`accessToken=${adminToken};`])
                .send(tenant1);

            expect(result.body).toHaveProperty("id");
            expect((result.body as CreateTenantResponse).id).toBeDefined();

            const res = await request(app)
                .get(`/tenant/${(result.body as CreateTenantResponse).id}`)
                .set("Cookie", [`accessToken=${adminToken};`]);

            expect(res.statusCode).toBe(200);
        });

        it("should find and return the requested tenant", async () => {
            const tenant = {
                name: "tenant_1",
                address: "address_1",
            };

            const adminToken = jwks.token({
                sub: "1",
                role: Roles.ADMIN,
            });

            const result = await request(app)
                .post("/tenant/create")
                .set("Cookie", [`accessToken=${adminToken};`])
                .send(tenant);

            const res = await request(app)
                .get(`/tenant/${(result.body as CreateTenantResponse).id}`)
                .set("Cookie", [`accessToken=${adminToken};`]);

            expect(res.body).toHaveProperty("tenant");
            expect((res.body as GetTenantResponse).tenant).toHaveProperty("id");
            expect((res.body as GetTenantResponse).tenant.id).toBeDefined();
            expect((res.body as GetTenantResponse).tenant.name).toBe(
                "tenant_1"
            );
            expect((res.body as GetTenantResponse).tenant.address).toBe(
                "address_1"
            );
        });
    });

    describe("Given missing fields", () => {
        it("should return 401 if user is not authenticated", async () => {
            const res = await request(app).get("/tenant/get");
            expect(res.statusCode).toBe(401);
        });

        it("should return 403 if user is not authorized", async () => {
            const customerToken = jwks.token({
                sub: "1",
                role: Roles.CUSTOMER,
            });

            const res = await request(app)
                .get("/tenant/get")
                .set("Cookie", [`accessToken=${customerToken};`]);

            expect(res.statusCode).toBe(403);
        });

        it("should return 404 if requested tenant is not found!", async () => {
            const adminToken = jwks.token({
                sub: "1",
                role: Roles.ADMIN,
            });

            const res = await request(app)
                .get(`/tenant/123`)
                .set("Cookie", [`accessToken=${adminToken};`]);

            expect(res.statusCode).toBe(404);
        });
    });
});

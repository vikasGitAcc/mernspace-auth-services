import type { DataSource } from "typeorm";
import request from "supertest";
import { app } from "../../src/app.ts";
import { AppDataSource } from "../../src/config/data_source.ts";
import { Tenant } from "../../src/entity/tenant.entity.ts";
import { createJWKSMock } from "mock-jwks";
import { Roles } from "../../src/constants/index.ts";
import type { ReturnIdResponse } from "../../src/types/user.types.ts";
import { User } from "../../src/entity/user.entity.ts";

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
            const tenantData = {
                name: "tenant_name",
                address: "tenant_address",
            };

            const adminToken = jwks.token({
                sub: "1",
                role: Roles.ADMIN,
            });

            const tenantRepository = AppDataSource.getRepository(Tenant);
            const tenant = await tenantRepository.save({ ...tenantData });

            const userData = {
                firstname: "VIKAS",
                lastname: "SINGH",
                email: "vikas@spec.space",
                password: "secret123",
                tenant: tenant,
            };

            const newUser = await request(app)
                .post("/users")
                .set("Cookie", [`accessToken=${adminToken};`])
                .send(userData);

            const res = await request(app)
                .delete(`/users/${(newUser.body as ReturnIdResponse).id}`)
                .set("Cookie", [`accessToken=${adminToken};`]);

            expect(res.statusCode).toBe(200);
        });

        it("should remove the manager from the database", async () => {
            const tenantData = {
                name: "tenant_name",
                address: "tenant_address",
            };

            const adminToken = jwks.token({
                sub: "1",
                role: Roles.ADMIN,
            });

            const tenantRepository = AppDataSource.getRepository(Tenant);
            const tenant = await tenantRepository.save({ ...tenantData });

            const userData = {
                firstname: "VIKAS",
                lastname: "SINGH",
                email: "vikas@spec.space",
                password: "secret123",
                tenant: tenant,
            };

            const newUser = await request(app)
                .post("/users")
                .set("Cookie", [`accessToken=${adminToken};`])
                .send(userData);

            const userRepository = AppDataSource.getRepository(User);
            const users = await userRepository.find();
            expect(users).not.toHaveLength(0);
            expect(users[0]?.role).toBe(Roles.MANAGER);

            await request(app)
                .delete(`/users/${(newUser.body as ReturnIdResponse).id}`)
                .set("Cookie", [`accessToken=${adminToken};`]);

            const no_users = await userRepository.find();
            expect(no_users).toHaveLength(0);
        });
    });

    describe("Given missing fields", () => {
        it("should return 401 if user is not authenticated", async () => {
            const res = await request(app).delete("/users/123");
            expect(res.statusCode).toBe(401);
        });

        it("should return 403 if user is not authorized", async () => {
            const customerToken = jwks.token({
                sub: "1",
                role: Roles.CUSTOMER,
            });

            const res = await request(app)
                .delete("/users/123")
                .set("Cookie", [`accessToken=${customerToken};`]);

            expect(res.statusCode).toBe(403);
        });
    });
});

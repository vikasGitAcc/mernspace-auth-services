import type { DataSource } from "typeorm";
import request from "supertest";
import { app } from "../../src/app.ts";
import { User } from "../../src/entity/user.entity.ts";
import { Roles } from "../../src/constants/index.ts";
import { createJWKSMock } from "mock-jwks";
import type { JWKSMock } from "mock-jwks";
import { AppDataSource } from "../../src/config/data_source.ts";
import { Tenant } from "../../src/entity/tenant.entity.ts";
import type { ReturnIdResponse } from "../../src/types/user.types.ts";

describe("POST /users/", () => {
    let connection: DataSource;
    let jwks: ReturnType<typeof createJWKSMock>;
    let stopMock: ReturnType<JWKSMock["start"]>;
    beforeAll(async () => {
        jwks = createJWKSMock("http://localhost:5501");
        connection = await AppDataSource.initialize();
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
                name: "tenant_1",
                address: "address_1",
            };

            const tenantRepository = AppDataSource.getRepository(Tenant);
            const tenant = await tenantRepository.save(tenantData);

            const adminData = {
                firstname: "vikas",
                lastname: "singh",
                email: "vikas@spec.space",
                password: "secret123",
                tenant: tenant,
            };
            const userRepository = connection.getRepository(User);
            const admin = await userRepository.save({
                ...adminData,
                role: Roles.ADMIN,
            });

            const accessToken = jwks.token({
                sub: String(admin.id),
                role: admin.role,
            });

            const userData = {
                firstname: "dhyan",
                lastname: "singh",
                email: "dhyan@spec.space",
                password: "secret123",
            };
            const res = await request(app)
                .post("/users")
                .set("Cookie", [`accessToken=${accessToken};`])
                .send(userData);

            expect(res.statusCode).toBe(201);
        });

        it("should persist the user in the database", async () => {
            const tenantData = {
                name: "tenant_1",
                address: "address_1",
            };

            const tenantRepository = AppDataSource.getRepository(Tenant);
            const tenant = await tenantRepository.save(tenantData);

            const adminData = {
                firstname: "vikas",
                lastname: "singh",
                email: "vikas@spec.space",
                password: "secret123",
            };

            const userRepository = connection.getRepository(User);
            const admin = await userRepository.save({
                ...adminData,
                role: Roles.ADMIN,
            });

            const accessToken = jwks.token({
                sub: String(admin.id),
                role: admin.role,
            });

            const managerData = {
                firstname: "dhyan",
                lastname: "singh",
                email: "dhyan@spec.space",
                password: "secret123",
                tenant: tenant,
            };

            await request(app)
                .post("/users")
                .set("Cookie", [`accessToken=${accessToken};`])
                .send(managerData);

            const usersRepository = AppDataSource.getRepository(User);
            const users = await usersRepository.find();

            expect(users).toHaveLength(2);
            expect(users[1]?.email).toBe(managerData.email);
        });

        it("should return the id of the persisted user", async () => {
            const tenantData = {
                name: "tenant_1",
                address: "address_1",
            };

            const tenantRepository = AppDataSource.getRepository(Tenant);
            const tenant = await tenantRepository.save(tenantData);

            const adminData = {
                firstname: "vikas",
                lastname: "singh",
                email: "vikas@spec.space",
                password: "secret123",
                tenant: tenant,
            };

            const userRepository = connection.getRepository(User);
            const admin = await userRepository.save({
                ...adminData,
                role: Roles.ADMIN,
            });

            const accessToken = jwks.token({
                sub: String(admin.id),
                role: admin.role,
            });

            const userData = {
                firstname: "dhyan",
                lastname: "singh",
                email: "dhyan@spec.space",
                password: "secret123",
            };

            const response = await request(app)
                .post("/users")
                .set("Cookie", [`accessToken=${accessToken};`])
                .send(userData);

            expect(response.body).toHaveProperty("id");
            expect((response.body as ReturnIdResponse).id).toBeDefined();
        });

        it("should convert the email to lowercase after trimming whitespaces", async () => {
            const adminData = {
                firstname: "vikas",
                lastname: "singh",
                email: "admin@spec.space",
                password: "secret123",
            };

            const userRepository = connection.getRepository(User);
            const admin = await userRepository.save({
                ...adminData,
                role: Roles.ADMIN,
            });

            const accessToken = jwks.token({
                sub: String(admin.id),
                role: admin.role,
            });

            const tenantData = {
                name: "tenant_1",
                address: "address_1",
            };

            const tenantRepository = AppDataSource.getRepository(Tenant);
            const tenant = await tenantRepository.save(tenantData);

            const managerData = {
                firstname: "vikas",
                lastname: "singh",
                email: " vikAS@Spec.space ",
                password: "secret123",
                tenant: tenant,
            };

            await request(app)
                .post("/users")
                .set("Cookie", [`accessToken=${accessToken}`])
                .send(managerData);
            const users = await userRepository.find();

            expect(users[1]?.email).toBe(
                managerData.email.trim().toLowerCase()
            );
        });

        it("should store firstname and lastname in lowercase after trimming the whitespaces in the database", async () => {
            const tenantData = {
                name: "tenant_1",
                address: "address_1",
            };

            const tenantRepository = AppDataSource.getRepository(Tenant);
            const tenant = await tenantRepository.save(tenantData);

            const adminData = {
                firstname: "vikas",
                lastname: "singh",
                email: "vikas@spec.space",
                password: "secret123",
            };

            const userRepository = connection.getRepository(User);
            const admin = await userRepository.save({
                ...adminData,
                role: Roles.ADMIN,
            });

            const accessToken = jwks.token({
                sub: String(admin.id),
                role: admin.role,
            });

            const managerData = {
                firstname: "DHYAN",
                lastname: "SINGH",
                email: "dhyan@spec.space",
                password: "secret123",
                tenant: tenant,
            };

            await request(app)
                .post("/users")
                .set("Cookie", [`accessToken=${accessToken};`])
                .send(managerData);

            const usersRepository = AppDataSource.getRepository(User);
            const users = await usersRepository.find();

            expect(users).toHaveLength(2);
            expect(users[1]?.firstname).toBe(
                managerData.firstname.trim().toLowerCase()
            );
            expect(users[1]?.lastname).toBe(
                managerData.lastname.trim().toLowerCase()
            );
        });
    });

    describe("Given missing fields", () => {
        it("should return 401 if user is not authenticated", async () => {
            const managerData = {
                firstname: "vikas",
                lastname: "singh",
                email: "vikas@spec.space",
                password: "secret123",
            };

            const res = await request(app).post("/users").send(managerData);
            expect(res.status).toBe(401);
        });

        it("should return 403 if user is not authorized", async () => {
            const tenantData = {
                name: "tenant_1",
                address: "address_1",
            };

            const tenantRepository = AppDataSource.getRepository(Tenant);
            const tenant = await tenantRepository.save(tenantData);

            const adminData = {
                firstname: "vikas",
                lastname: "singh",
                email: "vikas@spec.space",
                password: "secret123",
            };

            const userRepository = connection.getRepository(User);
            const manager = await userRepository.save({
                ...adminData,
                role: Roles.MANAGER,
            });

            const accessToken = jwks.token({
                sub: String(manager.id),
                role: manager.role,
            });

            const managerData = {
                firstname: "dhyan",
                lastname: "singh",
                email: "dhyan@spec.space",
                password: "secret123",
                tenant: tenant,
            };

            const response = await request(app)
                .post("/users")
                .set("Cookie", [`accessToken=${accessToken};`])
                .send(managerData);

            expect(response.statusCode).toBe(403);
        });

        it("should return 400 if firstname is missing", async () => {
            const adminData = {
                firstname: "vikas",
                lastname: "singh",
                email: "admin@spec.space",
                password: "secret123",
            };

            const userRepository = connection.getRepository(User);
            const admin = await userRepository.save({
                ...adminData,
                role: Roles.ADMIN,
            });

            const accessToken = jwks.token({
                sub: String(admin.id),
                role: admin.role,
            });

            const tenantData = {
                name: "tenant_1",
                address: "address_1",
            };

            const tenantRepository = AppDataSource.getRepository(Tenant);
            const tenant = await tenantRepository.save(tenantData);

            const managerData = {
                lastname: "singh",
                email: " vikAS@Spec.space ",
                password: "secret",
                tenant: tenant,
            };

            const response = await request(app)
                .post("/users")
                .set("Cookie", [`accessToken=${accessToken}`])
                .send(managerData);

            expect(response.statusCode).toBe(400);
        });

        it("should return 400 if lastname is missing", async () => {
            const adminData = {
                firstname: "vikas",
                lastname: "singh",
                email: "admin@spec.space",
                password: "secret123",
            };

            const userRepository = connection.getRepository(User);
            const admin = await userRepository.save({
                ...adminData,
                role: Roles.ADMIN,
            });

            const accessToken = jwks.token({
                sub: String(admin.id),
                role: admin.role,
            });

            const tenantData = {
                name: "tenant_1",
                address: "address_1",
            };

            const tenantRepository = AppDataSource.getRepository(Tenant);
            const tenant = await tenantRepository.save(tenantData);

            const managerData = {
                firstname: "vikas",
                email: " vikAS@Spec.space ",
                password: "secret",
                tenant: tenant,
            };

            const response = await request(app)
                .post("/users")
                .set("Cookie", [`accessToken=${accessToken}`])
                .send(managerData);

            expect(response.statusCode).toBe(400);
        });
        it("should return 400 if email field is missing", async () => {
            const adminData = {
                firstname: "vikas",
                lastname: "singh",
                email: "admin@spec.space",
                password: "secret123",
            };

            const userRepository = connection.getRepository(User);
            const admin = await userRepository.save({
                ...adminData,
                role: Roles.ADMIN,
            });

            const accessToken = jwks.token({
                sub: String(admin.id),
                role: admin.role,
            });

            const tenantData = {
                name: "tenant_1",
                address: "address_1",
            };

            const tenantRepository = AppDataSource.getRepository(Tenant);
            const tenant = await tenantRepository.save(tenantData);

            const managerData = {
                firstname: "vikas",
                lastname: "singh",
                password: "secret",
                tenant: tenant,
            };

            const response = await request(app)
                .post("/users")
                .set("Cookie", [`accessToken=${accessToken}`])
                .send(managerData);

            expect(response.statusCode).toBe(400);
        });
        it("should return 400 if password field is missing", async () => {
            const adminData = {
                firstname: "vikas",
                lastname: "singh",
                email: "admin@spec.space",
                password: "secret123",
            };

            const userRepository = connection.getRepository(User);
            const admin = await userRepository.save({
                ...adminData,
                role: Roles.ADMIN,
            });

            const accessToken = jwks.token({
                sub: String(admin.id),
                role: admin.role,
            });

            const tenantData = {
                name: "tenant_1",
                address: "address_1",
            };

            const tenantRepository = AppDataSource.getRepository(Tenant);
            const tenant = await tenantRepository.save(tenantData);

            const managerData = {
                firstname: "vikas",
                lastname: "singh",
                email: "vikas@spec.space",
                tenant: tenant,
            };

            const response = await request(app)
                .post("/users")
                .set("Cookie", [`accessToken=${accessToken}`])
                .send(managerData);

            expect(response.statusCode).toBe(400);
        });

        it("should return 400 if tenant field is missing", async () => {
            const adminData = {
                firstname: "vikas",
                lastname: "singh",
                email: "admin@spec.space",
                password: "secret123",
            };

            const userRepository = connection.getRepository(User);
            const admin = await userRepository.save({
                ...adminData,
                role: Roles.ADMIN,
            });

            const accessToken = jwks.token({
                sub: String(admin.id),
                role: admin.role,
            });

            const managerData = {
                firstname: "vikas",
                lastname: "singh",
                email: "vikas@spec.space",
                password: "secret",
            };

            const response = await request(app)
                .post("/users")
                .set("Cookie", [`accessToken=${accessToken}`])
                .send(managerData);

            expect(response.statusCode).toBe(400);
        });
    });

    describe("Fields are not in proper format", () => {
        it("should return 400 if password length is less than 8 characters", async () => {
            const adminData = {
                firstname: "vikas",
                lastname: "singh",
                email: "admin@spec.space",
                password: "secret123",
            };

            const userRepository = connection.getRepository(User);
            const admin = await userRepository.save({
                ...adminData,
                role: Roles.ADMIN,
            });

            const accessToken = jwks.token({
                sub: String(admin.id),
                role: admin.role,
            });

            const tenantData = {
                name: "tenant_1",
                address: "address_1",
            };

            const tenantRepository = AppDataSource.getRepository(Tenant);
            const tenant = await tenantRepository.save(tenantData);

            const managerData = {
                firstname: "vikas",
                lastname: "singh",
                email: " vikAS@Spec.space ",
                password: "secret",
                tenant: tenant,
            };

            const response = await request(app)
                .post("/users")
                .set("Cookie", [`accessToken=${accessToken}`])
                .send(managerData);

            expect(response.statusCode).toBe(400);
        });
    });
});

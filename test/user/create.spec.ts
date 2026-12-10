import type { DataSource } from "typeorm";
import {
    describe,
    expect,
    it,
    beforeAll,
    afterAll,
    beforeEach,
    afterEach,
} from "@jest/globals";
import { Roles } from "../../src/constants/index.ts";
import { createJWKSMock } from "mock-jwks";
import type { JWKSMock } from "mock-jwks";
import { AppDataSource } from "../../src/config/data_source.ts";
import {
    RequestTypes,
    type ReturnIdResponse,
} from "../../src/types/user.types.ts";
import { createUser } from "../utils/create.ts";
import { createTenant } from "../utils/create.ts";
import { httpCall } from "../utils/htttpCall.ts";
import { TestTenantData, TestUserData } from "../utils/index.ts";
import { getAllUsers } from "../utils/get.ts";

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
            const adminData = { ...TestUserData, role: Roles.ADMIN };

            const admin = await createUser(adminData, connection);

            const accessToken = jwks.token({
                sub: String(admin.id),
                role: admin.role,
            });

            const tenantData = {
                ...TestTenantData,
                name: "Lakhanpal",
            };

            const tenant = await createTenant(tenantData, connection);

            const userData = {
                ...TestUserData,
                email: "dhyan@spec.space",
                role: Roles.MANAGER,
                tenantId: tenant.id,
            };

            const res = await httpCall(
                RequestTypes.POST,
                "/users/create",
                userData,
                accessToken
            );
            expect(res.statusCode).toBe(201);
        });

        it("should persist the user in the database", async () => {
            const tenantData = {
                ...TestTenantData,
                name: "Saini_Smose_wala",
            };

            const tenant = await createTenant(tenantData, connection);

            const adminData = { ...TestUserData, role: Roles.ADMIN };

            const admin = await createUser(adminData, connection);

            const accessToken = jwks.token({
                sub: String(admin.id),
                role: admin.role,
            });

            const userData = {
                ...TestUserData,
                email: "dhyan@spec.space",
                role: Roles.MANAGER,
                tenantId: tenant.id,
            };

            await httpCall(
                RequestTypes.POST,
                "/users/create",
                userData,
                accessToken
            );

            const users = await getAllUsers(connection);

            expect(users).toHaveLength(2);
            expect(users[1]?.email).toBe(userData.email);
        });

        it("should return the id of the persisted user", async () => {
            const tenantData = { ...TestTenantData, name: "Bikaner" };

            const tenant = await createTenant(tenantData, connection);

            const adminData = {
                ...TestUserData,
                role: Roles.ADMIN,
            };

            const admin = await createUser(adminData, connection);

            const accessToken = jwks.token({
                sub: String(admin.id),
                role: admin.role,
            });

            const userData = {
                ...TestUserData,
                email: "dhyan@spec.space",
                role: Roles.MANAGER,
                tenantId: tenant.id,
            };

            const response = await httpCall(
                RequestTypes.POST,
                "/users/create",
                userData,
                accessToken
            );

            expect(response.body).toHaveProperty("id");
            expect((response.body as ReturnIdResponse).id).toBeDefined();
        });

        it("should convert the email to lowercase after trimming whitespaces", async () => {
            const adminData = { ...TestUserData, role: Roles.ADMIN };

            const admin = await createUser(adminData, connection);

            const accessToken = jwks.token({
                sub: String(admin.id),
                role: admin.role,
            });

            const tenantData = { ...TestTenantData, name: "Bikaner" };

            const tenant = await createTenant(tenantData, connection);

            const userData = {
                ...TestUserData,
                email: "  DhyaN@sPec.spAce",
                role: Roles.MANAGER,
                tenantId: tenant.id,
            };

            await httpCall(
                RequestTypes.POST,
                "/users/create",
                userData,
                accessToken
            );

            const users = await getAllUsers(connection);

            expect(users[1]?.email).toBe(userData.email.trim().toLowerCase());
        });
    });

    describe("Given missing fields", () => {
        it("should return 401 if user is not authenticated", async () => {
            const userData = TestUserData;

            const res = await httpCall(
                RequestTypes.POST,
                "/users/create",
                userData
            );

            expect(res.status).toBe(401);
        });

        it("should return 403 if user is not authorized", async () => {
            const tenantData = {
                ...TestTenantData,
                name: "Lakhanpal",
            };

            const tenant = await createTenant(tenantData, connection);

            const userData = {
                ...TestUserData,
                role: Roles.CUSTOMER,
            };

            const user = await createUser(userData, connection);

            const accessToken = jwks.token({
                sub: String(user.id),
                role: user.role,
            });

            const managerData = {
                ...TestUserData,
                email: "manager@spec.space",
                role: Roles.MANAGER,
                tenantId: tenant.id,
            };

            const response = await httpCall(
                RequestTypes.POST,
                "/users/create",
                managerData,
                accessToken
            );

            expect(response.statusCode).toBe(403);
        });
    });

    describe("Fields are not in proper format", () => {
        it("should return 400 if password length is less than 8 characters", async () => {
            const userData = { ...TestUserData, role: Roles.ADMIN };

            const admin = await createUser(userData, connection);

            const accessToken = jwks.token({
                sub: String(admin.id),
                role: admin.role,
            });

            const tenantData = { ...TestTenantData, name: "Bikaner" };

            const tenant = await createTenant(tenantData, connection);

            const managerData = {
                firstname: "vikas",
                lastname: "singh",
                email: " vikAS@Spec.space ",
                password: "secret",
                role: Roles.MANAGER,
                tenantId: tenant.id,
            };

            const response = await httpCall(
                RequestTypes.POST,
                "/users/create",
                managerData,
                accessToken
            );

            expect(response.statusCode).toBe(400);
        });

        it("should return 400 if firstname is missing", async () => {
            const adminData = { ...TestUserData, role: Roles.ADMIN };

            const admin = await createUser(adminData, connection);

            const accessToken = jwks.token({
                sub: String(admin.id),
                role: admin.role,
            });

            const tenantData = { ...TestTenantData, name: "Bikaner" };

            const tenant = await createTenant(tenantData, connection);

            const managerData = {
                lastname: "singh",
                email: " vikAS@Spec.space ",
                password: "secret",
                role: Roles.MANAGER,
                tenantId: tenant.id,
            };

            const response = await httpCall(
                RequestTypes.POST,
                "/users/create",
                managerData,
                accessToken
            );

            expect(response.statusCode).toBe(400);
        });

        it("should return 400 if lastname is missing", async () => {
            const adminData = { ...TestUserData, role: Roles.ADMIN };

            const admin = await createUser(adminData, connection);

            const accessToken = jwks.token({
                sub: String(admin.id),
                role: admin.role,
            });

            const tenantData = { ...TestTenantData, name: "Bikaner" };

            const tenant = await createTenant(tenantData, connection);

            const managerData = {
                firstname: "vikas",
                email: " vikAS@Spec.space ",
                password: "secret",
                role: Roles.MANAGER,
                tenantId: tenant.id,
            };

            const response = await httpCall(
                RequestTypes.POST,
                "/users/create",
                managerData,
                accessToken
            );

            expect(response.statusCode).toBe(400);
        });

        it("should return 400 if email field is missing", async () => {
            const adminData = { ...TestUserData, role: Roles.ADMIN };

            const admin = await createUser(adminData, connection);

            const accessToken = jwks.token({
                sub: String(admin.id),
                role: admin.role,
            });

            const tenantData = { ...TestTenantData, name: "Bikaner" };

            const tenant = await createTenant(tenantData, connection);

            const managerData = {
                firstname: "vikas",
                lastname: "singh",
                password: "secret",
                role: Roles.MANAGER,
                tenantId: tenant.id,
            };

            const response = await httpCall(
                RequestTypes.POST,
                "/users/create",
                managerData,
                accessToken
            );

            expect(response.statusCode).toBe(400);
        });
        it("should return 400 if password field is missing", async () => {
            const adminData = { ...TestUserData, role: Roles.ADMIN };

            const admin = await createUser(adminData, connection);

            const accessToken = jwks.token({
                sub: String(admin.id),
                role: admin.role,
            });

            const tenantData = { ...TestTenantData, name: "Bikaner" };

            const tenant = await createTenant(tenantData, connection);

            const managerData = {
                firstname: "vikas",
                lastname: "singh",
                email: "vikas@spec.space",
                role: Roles.MANAGER,
                tenantId: tenant.id,
            };

            const response = await httpCall(
                RequestTypes.POST,
                "/users/create",
                managerData,
                accessToken
            );

            expect(response.statusCode).toBe(400);
        });

        it("should return 400 if tenant field is missing", async () => {
            const adminData = { ...TestUserData, role: Roles.ADMIN };

            const admin = await createUser(adminData, connection);

            const accessToken = jwks.token({
                sub: String(admin.id),
                role: admin.role,
            });

            const managerData = {
                firstname: "vikas",
                lastname: "singh",
                email: "vikas@spec.space",
                password: "secret",
                role: Roles.MANAGER,
            };

            const response = await httpCall(
                RequestTypes.POST,
                "/users/create",
                managerData,
                accessToken
            );

            expect(response.statusCode).toBe(400);
        });
    });
});

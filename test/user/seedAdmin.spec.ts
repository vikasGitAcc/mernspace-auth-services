import type { DataSource } from "typeorm";
import {
    describe,
    expect,
    it,
    beforeAll,
    afterAll,
    beforeEach,
} from "@jest/globals";
import { Roles } from "../../src/constants/index.ts";
import { AppDataSource } from "../../src/config/data_source.ts";
import { RequestTypes } from "../../src/types/user.types.ts";
import { createUser } from "../utils/create.ts";
import { createTenant } from "../utils/create.ts";
import { httpCall } from "../utils/htttpCall.ts";
import { TestTenantData, TestUserData } from "../utils/index.ts";
import { seedAdmin } from "../../src/seed/Admin.seed.ts";
import { User } from "../../src/entity/user.entity.ts";

describe("seed admin", () => {
    let connection: DataSource;
    beforeAll(async () => {
        connection = await AppDataSource.initialize();
    });

    beforeEach(async () => {
        await connection.dropDatabase();
        await connection.synchronize();
        await seedAdmin();
    });

    afterAll(async () => {
        await connection.destroy();
    });

    describe("Given all fields", () => {
        it("should persist seed admin in the database", async () => {
            const userRepo = connection.getRepository(User);
            const users = await userRepo.find();
            expect(users).toHaveLength(1);
            expect(users[0]).toHaveProperty("id");
            expect(users[0].role).toBe(Roles.ADMIN);
        });
    });
});

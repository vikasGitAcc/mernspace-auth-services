import type { DataSource } from "typeorm";
import { User } from "../../src/entity/user.entity";

export async function getAllUsers(connection: DataSource) {
    const userRepositroy = connection.getRepository(User);
    return await userRepositroy.find();
}

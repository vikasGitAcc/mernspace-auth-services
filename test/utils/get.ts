import type { DataSource } from "typeorm";
import { User } from "../../src/entity/user.entity";
import { Tenant } from "../../src/entity/tenant.entity";

export async function getAllUsers(connection: DataSource) {
    const userRepositroy = connection.getRepository(User);
    return await userRepositroy.find();
}

export async function getTenantById(id: number, connection: DataSource) {
    const tenantRepository = connection.getRepository(Tenant);
    return await tenantRepository.findOneBy({ id });
}

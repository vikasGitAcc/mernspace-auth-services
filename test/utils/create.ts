import type { DataSource } from "typeorm";
import { User } from "../../src/entity/user.entity";
import type { UserData } from "../../src/types/user.types";
import type { TenantData } from "../../src/types/tenant.types";
import { Tenant } from "../../src/entity/tenant.entity";

export async function createUser(
    { firstname, lastname, email, password, role, tenantId }: UserData,
    connection: DataSource
) {
    const userData = {
        firstname,
        lastname,
        email,
        password,
        role,
        tenantId,
    };

    const userRepository = connection.getRepository(User);
    return await userRepository.save({
        ...userData,
    });
}

export async function createTenant(
    { name, address }: TenantData,
    connection: DataSource
) {
    const tenantData = { name, address };
    const tenantRepository = connection.getRepository(Tenant);
    return await tenantRepository.save(tenantData);
}

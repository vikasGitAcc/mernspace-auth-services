import type { Repository } from "typeorm";
import { Tenant } from "../entity/tenant.entity.ts";
import type { TenantData } from "../types/tenant.types.ts";
import createHttpError from "http-errors";

export class TenantService {
    constructor(private readonly tenantRepository: Repository<Tenant>) {}

    async create(tenantData: TenantData): Promise<Tenant> {
        const tenant = await this.tenantRepository.save({
            name: tenantData.name,
            address: tenantData.address,
        });
        return tenant;
    }

    async list() {
        return await this.tenantRepository.find();
    }

    async getById(id: number) {
        return await this.tenantRepository.findOne({ where: { id } });
    }

    async delete(id: number) {
        return await this.tenantRepository.delete({ id });
    }

    async updateById(id: number, data: Partial<TenantData>) {
        if (Object.keys(data).length === 0) {
            throw createHttpError(400, "No properties provided for update");
        }

        return await this.tenantRepository.update(id, data);
    }
}

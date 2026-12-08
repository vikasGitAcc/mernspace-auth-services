import type { Repository } from "typeorm";
import { Tenant } from "../entity/tenant.entity";
import type { TenantData } from "../types/tenant.types";

export class TenantService {
    constructor(private tenantRepository: Repository<Tenant>) {}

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
}

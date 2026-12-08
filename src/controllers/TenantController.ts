import type { Request, NextFunction, Response } from "express";
import type {
    CreateTenantRequest,
    GetTenantRequest,
} from "../types/tenant.types";
import type { TenantService } from "../services/tenant.service";
import type { Logger } from "winston";
import { validationResult } from "express-validator";
import createHttpError from "http-errors";

export class TenantController {
    constructor(
        private tenantService: TenantService,
        private logger: Logger
    ) {}
    async create(req: CreateTenantRequest, res: Response, next: NextFunction) {
        try {
            const result = validationResult(req);
            if (!result.isEmpty()) {
                return res
                    .status(400)
                    .json({ errors: result.array({ onlyFirstError: true }) });
            }

            const { name, address } = req.body;
            this.logger.debug("Create tenant request received", {
                name,
                address,
            });

            const tenant = await this.tenantService.create({ name, address });
            this.logger.info("Tenant has been created successfully", {
                id: tenant.id,
            });

            res.status(201).json({ id: tenant.id });
        } catch (err) {
            next(err);
            return;
        }
    }

    async list(req: Request, res: Response, next: NextFunction) {
        try {
            const tenants = await this.tenantService.list();
            this.logger.info("Tenants list has been fetched successfully");
            return res.json({ tenants });
        } catch (err) {
            next(err);
            return;
        }
    }

    async findById(req: GetTenantRequest, res: Response, next: NextFunction) {
        try {
            const tenant = await this.tenantService.getById(
                Number(req.params.id)
            );
            if (!tenant) {
                const error = createHttpError(
                    404,
                    "Requested tenant not present in the database!"
                );
                throw error;
            }
            this.logger.info(
                "Tenant record has been fetched successfully",
                tenant
            );
            return res.json({ tenant });
        } catch (err) {
            next(err);
            return;
        }
    }

    async delete(req: Request, res: Response, next: NextFunction) {
        try {
            const result = await this.tenantService.delete(
                Number(req.params.id)
            );

            this.logger.info(
                "Tenant has been removed from the database successfully",
                result
            );
            return res.json({ result });
        } catch (err) {
            next(err);
            return;
        }
    }
}

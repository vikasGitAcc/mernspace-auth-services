import { Router } from "express";
import type { Response, NextFunction } from "express";
import { TenantController } from "../controllers/TenantController";
import type { CreateTenantRequest } from "../types/tenant.types";
import { TenantService } from "../services/tenant.service";
import { logger } from "../config/winston";
import { AppDataSource } from "../config/data_source";
import { Tenant } from "../entity/tenant.entity";
import createTenantRequest from "../validators/tenant-create.validators.ts";
import authenticate from "../middlewares/authenticate.ts";
import { canAccess } from "../middlewares/canAccess.ts";
import { Roles } from "../constants/index.ts";

const router = Router();

const tenantRepository = AppDataSource.getRepository(Tenant);

const tenantService = new TenantService(tenantRepository);
const tenantController = new TenantController(tenantService, logger);

router.post(
    "/",
    authenticate,
    canAccess([Roles.CUSTOMER]),
    createTenantRequest,
    async (req: CreateTenantRequest, res: Response, next: NextFunction) =>
        tenantController.create(req, res, next)
);

export default router;

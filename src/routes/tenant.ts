import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import { TenantController } from "../controllers/TenantController.ts";
import type {
    CreateTenantRequest,
    GetTenantRequest,
} from "../types/tenant.types.ts";
import { TenantService } from "../services/tenant.service.ts";
import { logger } from "../config/winston.ts";
import { AppDataSource } from "../config/data_source.ts";
import { Tenant } from "../entity/tenant.entity.ts";
import createTenantRequest from "../validators/tenant-create.validators.ts";
import authenticate from "../middlewares/authenticate.ts";
import { canAccess } from "../middlewares/canAccess.ts";
import { Roles } from "../constants/index.ts";

const router = Router();

const tenantRepository = AppDataSource.getRepository(Tenant);

const tenantService = new TenantService(tenantRepository);
const tenantController = new TenantController(tenantService, logger);

router.post(
    "/create",
    authenticate,
    canAccess([Roles.ADMIN]),
    createTenantRequest,
    async (req: CreateTenantRequest, res: Response, next: NextFunction) =>
        tenantController.create(req, res, next)
);

router.get(
    "/",
    authenticate,
    canAccess([Roles.ADMIN]),
    async (req: Request, res: Response, next: NextFunction) =>
        tenantController.list(req, res, next)
);

router.get(
    "/:id",
    authenticate,
    canAccess([Roles.ADMIN]),
    async (req: Request, res: Response, next: NextFunction) =>
        tenantController.findById(req as GetTenantRequest, res, next)
);

router.delete(
    "/:id",
    authenticate,
    canAccess([Roles.ADMIN]),
    async (req: Request, res: Response, next: NextFunction) =>
        tenantController.delete(req, res, next)
);

router.patch(
    "/:id",
    authenticate,
    canAccess([Roles.ADMIN]),
    async (req: Request, res: Response, next: NextFunction) =>
        tenantController.updateById(req as CreateTenantRequest, res, next)
);

export default router;

import type { Request } from "express";

export interface TenantData {
    name?: string;
    address: string;
}

export interface CreateTenantRequest extends Request {
    body: TenantData;
}

export interface TenantListResponse {
    tenants: object[];
}

export interface CreateTenantResponse {
    id: number;
}

export interface GetTenantResponse {
    tenant: {
        id: number;
        name: string;
        address: string;
    };
}

export interface GetTenantRequest extends Request {
    params: {
        id: string;
    };
}

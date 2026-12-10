import type { Request } from "express";
import type { Tenant } from "../entity/tenant.entity.ts";

export interface UserData {
    firstname: string;
    lastname: string;
    email?: string;
    password: string;
    role?: string;
    tenantId?: number;
}

export interface loginData {
    email: string;
    password: string;
}

export interface RegisterUserRequest extends Request {
    body: UserData;
}

export interface LoginUserRequest extends Request {
    body: loginData;
}

export interface AuthRequest extends Request {
    auth: {
        sub: string;
        role: string;
    };
}

export type authCookie = {
    accessToken: string;
    refreshToken: string;
};

export type tokenPayload = {
    sub: string;
    role: string;
    jti: string;
};

export interface RefreshAuthRequest extends Request {
    auth: { sub: string; role: string; iat: number; exp: number; jti: string };
}

export interface ReturnIdResponse {
    id: number;
}

export interface UsersListResponse {
    users: object[];
}

export interface USER {
    id: number;
    firstname: string;
    lastname: string;
    email: string;
    password: string;
    role: string;
    tenant: Tenant;
}

export interface FindUserResponse {
    user: USER;
}

export enum RequestTypes {
    POST = "post",
    GET = "get",
    DELETE = "delete",
    PATCH = "patch",
}

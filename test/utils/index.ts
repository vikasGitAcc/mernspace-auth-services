import type { TenantData } from "../../src/types/tenant.types";
import type { UserData } from "../../src/types/user.types";

export const TestUserData: UserData = {
    firstname: "vikas",
    lastname: "singh",
    password: "secret123",
    email: "vikas@spec.space",
};

export const TestTenantData: TenantData = {
    address: "address",
};

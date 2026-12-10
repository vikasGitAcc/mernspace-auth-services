import { DataSource } from "typeorm";
import { Config } from "./config.ts";
import { User } from "../entity/user.entity.ts";
import { RefreshToken } from "../entity/refreshToken.entity.ts";
import { Tenant } from "../entity/tenant.entity.ts";

export const AppDataSource = new DataSource({
    type: "postgres",
    host: Config.DB_HOST,
    port: Number(Config.DB_PORT),
    username: Config.DB_USERNAME,
    password: Config.DB_PASSWORD,
    database: Config.DB_NAME,
    //Don't use it in the production, Keep it always false
    synchronize: false,
    logging: false,
    entities:
        process.env.NODE_ENV === "test"
            ? [User, RefreshToken, Tenant]
            : ["src/entity/**/*{.ts,.js}"],
    migrations:
        process.env.NODE_ENV === "test" ? [] : ["src/migrations/**/*{.ts,.js}"],
});

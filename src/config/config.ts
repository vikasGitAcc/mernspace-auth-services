import { config } from "dotenv";
import { fileURLToPath } from "url";

config({
    path: fileURLToPath(
        new URL(`../../.env.${process.env.NODE_ENV || "dev"}`, import.meta.url)
    ),
    quiet: true,
});

const {
    PORT,
    NODE_ENV,
    DB_NAME,
    DB_USERNAME,
    DB_PASSWORD,
    DB_PORT,
    DB_HOST,
    REFRESH_TOKEN_SECRET,
    JWKS_URI,
    PRIVATE_KEY,
    ADMIN_EMAIL,
    ADMIN_PASSWORD,
} = process.env;

const Config = {
    PORT,
    NODE_ENV,
    DB_NAME,
    DB_USERNAME,
    DB_PASSWORD,
    DB_PORT,
    DB_HOST,
    REFRESH_TOKEN_SECRET,
    JWKS_URI,
    PRIVATE_KEY,
    ADMIN_EMAIL,
    ADMIN_PASSWORD,
};

export { Config };

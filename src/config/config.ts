import { config } from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = fileURLToPath(import.meta.url);
const __root_dir = path.resolve(__dirname, "../../../");
config({
    path: path.join(__root_dir, `.env.${process.env.NODE_ENV || "dev"}`),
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
};

export { Config };

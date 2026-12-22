import { Config } from "../src/config/config.ts";
import { app } from "./app.ts";
import { logger } from "./config/winston.ts";
import { connectToDatabase } from "./db.connection.ts";
import { seedAdmin } from "./seed/Admin.seed.ts";

async function startServer() {
    try {
        await connectToDatabase();
        await seedAdmin();
        app.listen(Config.PORT, () => {
            logger.info(`Listening on port: http://localhost:${Config.PORT}`);
        });
    } catch (err) {
        logger.error("Error starting server:", err);
        process.exitCode = 1;
    }
}

await startServer();

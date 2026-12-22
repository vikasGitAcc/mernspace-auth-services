import { AppDataSource } from "../config/data_source.ts";
import { Roles } from "../constants/index.ts";
import { User } from "../entity/user.entity.ts";
import { logger } from "../config/winston.ts";
import bcrypt from "bcrypt";
import { Config } from "../config/config.ts";

async function seedAdmin(): Promise<User | undefined> {
    const adminData = {
        firstname: "vikas",
        lastname: "singh",
        email: Config.ADMIN_EMAIL?.toLowerCase().trim(),
        password: Config.ADMIN_PASSWORD?.trim(),
        role: Roles.ADMIN,
    };

    if (!adminData.email || !adminData.password) {
        logger.error("Email or password must required for seed admin");
        return;
    }

    const userRepository = AppDataSource.getRepository(User);
    const existingAdmin = await userRepository.findOneBy({
        email: adminData.email,
    });
    if (existingAdmin) {
        logger.info("Seed admin already exists!");
        return;
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(adminData.password, saltRounds);

    const admin = await userRepository.save({
        ...adminData,
        password: hashedPassword,
    });

    logger.info("Seed admin created successfully!");

    return admin;
}

export { seedAdmin };

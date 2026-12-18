import type { Repository } from "typeorm";
import { User } from "../entity/user.entity.ts";
import type { UserData } from "../types/user.types.ts";
import bcrypt from "bcrypt";
import createHttpError from "http-errors";

export class UserServices {
    constructor(private readonly userRepository: Repository<User>) {}

    async findByEmail(email: string) {
        const user = await this.userRepository.findOne({
            where: { email },
            select: ["id", "role", "password"],
        });
        if (!user) {
            const error = createHttpError(404, "Invalid email or password!");
            throw error;
        }

        return user;
    }

    async findById(id: number) {
        return await this.userRepository.findOne({ where: { id } });
    }

    async deleteById(id: number) {
        return await this.userRepository.delete({ id });
    }

    async list() {
        return await this.userRepository.find();
    }

    async create({
        firstname,
        lastname,
        email,
        password,
        role,
        tenantId,
    }: UserData) {
        const existingUser = await this.userRepository.findOne({
            where: { email },
        });
        if (existingUser) {
            const err = createHttpError(409, "email already exists!");
            throw err;
        }

        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        return await this.userRepository.save({
            firstname,
            lastname,
            email,
            password: hashedPassword,
            role,
            tenant: tenantId ? { id: tenantId } : undefined,
        });
    }

    async updateById(id: number, data: Partial<UserData>) {
        if (Object.keys(data).length === 0) {
            throw createHttpError(400, "No properties provided for update");
        }

        return this.userRepository.update(id, data);
    }
}

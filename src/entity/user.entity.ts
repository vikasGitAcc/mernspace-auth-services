import {
    Column,
    Entity,
    PrimaryGeneratedColumn,
    ManyToOne,
    BeforeInsert,
    BeforeUpdate,
} from "typeorm";
import { Tenant } from "./tenant.entity.ts";

@Entity("users")
export class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    firstname: string;

    @Column()
    lastname: string;

    @Column({ unique: true })
    email: string;

    @BeforeInsert()
    @BeforeUpdate()
    normalizeEmail() {
        this.email = this.email.toLowerCase().trim();
    }

    @Column({ select: false })
    password: string;

    @Column()
    role: string;

    @ManyToOne(() => Tenant)
    tenant: Tenant;
}

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  CreateDateColumn,
} from "typeorm";
import { Order } from "./Order";

export enum UserRole {
  ADMIN = "ADMIN",
  BUYER = "BUYER",
}

@Entity("users")
export class User {
  @PrimaryGeneratedColumn("uuid")
  declare id: string;

  @Column({ unique: true })
  declare email: string;

  @Column()
  declare password: string;

  @Column({
    type: "enum",
    enum: UserRole,
    default: UserRole.BUYER,
  })
  declare role: UserRole;

  @Column({ default: true })
  declare isActive: boolean;

  @OneToMany(() => Order, (order) => order.user)
  declare orders: Order[];

  @CreateDateColumn()
  declare createdAt: Date;
}

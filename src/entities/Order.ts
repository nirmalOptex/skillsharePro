import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  OneToOne,
  CreateDateColumn,
} from "typeorm";
import { User } from "./User";
import { OrderItem } from "./OrderItem";
import { Payment } from "./Payment";

export enum OrderStatus {
  PENDING = "PENDING",
  PAID = "PAID",
  SHIPPED = "SHIPPED",
  DELIVERED = "DELIVERED",
  CANCELLED = "CANCELLED",
}


@Entity("orders")
export class Order {
  @PrimaryGeneratedColumn("uuid")
  declare id: string;

  @ManyToOne(() => User, (user) => user.orders)
  declare user: User;

  @Column("decimal", { precision: 10, scale: 2 })
  declare totalAmount: number;

  @Column({
    type: "enum",
    enum: OrderStatus,
    default: OrderStatus.PENDING,
  })
  declare status: OrderStatus;

  @OneToMany(() => OrderItem, (item) => item.order, { cascade: true })
  declare items: OrderItem[];

  @OneToOne(() => Payment, (payment) => payment.order)
  declare payment: Payment;

  @CreateDateColumn()
  declare createdAt: Date;
}

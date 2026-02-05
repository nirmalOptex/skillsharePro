import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  CreateDateColumn,
} from "typeorm";
import { Order } from "./Order";

export enum PaymentStatus {
  PENDING = "PENDING",
  SUCCESS = "SUCCESS",
  REFUNDED = "REFUNDED",
}

@Entity("payments")
export class Payment {
  @PrimaryGeneratedColumn("uuid")
  declare id: string;

  @OneToOne(() => Order, (order) => order.payment)
  @JoinColumn()
  declare order: Order;

  @Column()
  declare paymentMethod: string;

  @Column({
    type: "enum",
    enum: PaymentStatus,
    default: PaymentStatus.PENDING,
  })
  declare paymentStatus: PaymentStatus;

  @Column({ nullable: true })
  declare transactionId: string;

  @CreateDateColumn()
  declare paidAt: Date;
}

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
} from "typeorm";
import { Order } from "./Order";
import { Book } from "./Book";

@Entity("order_items")
export class OrderItem {
  @PrimaryGeneratedColumn("uuid")
  declare id: string;

  @ManyToOne(() => Order, (order) => order.items)
  declare order: Order;

  @ManyToOne(() => Book, (book) => book.orderItems)
  declare book: Book;

  @Column()
  declare quantity: number;

  @Column("decimal", { precision: 10, scale: 2 })
  declare price: number;
}

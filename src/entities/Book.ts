import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  CreateDateColumn,
} from "typeorm";
import { OrderItem } from "./OrderItem";

@Entity("books")
export class Book {
  @PrimaryGeneratedColumn("uuid")
  declare id: string;

  @Column()
  declare title: string;

  @Column()
  declare author: string;

  @Column("decimal", { precision: 10, scale: 2 })
  declare price: number;

  @Column()
  declare stock: number;

  @Column({ default: true })
  declare isAvailable: boolean;

  @OneToMany(() => OrderItem, (item) => item.book)
  declare orderItems: OrderItem[];

  @CreateDateColumn()
  declare createdAt: Date;
}

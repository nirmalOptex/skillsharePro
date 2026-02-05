import "reflect-metadata";
import { DataSource, Or } from "typeorm";
import dotenv from "dotenv";
import { User } from "./entities/User";
import { Book } from "./entities/Book";
import { Order } from "./entities/Order";
import { OrderItem } from "./entities/OrderItem";
import { Payment } from "./entities/Payment";
dotenv.config();

export const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  synchronize: true, //  false in production
  logging: false,
  entities: [User, Book, Order, OrderItem, Payment],
});

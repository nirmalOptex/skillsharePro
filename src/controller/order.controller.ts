// src/controllers/order.controller.ts
import { NextFunction, Request, Response } from "express";
import { AppDataSource } from "../data-source";
import { Book } from "../entities/Book";
import { Order, OrderStatus } from "../entities/Order";
import { OrderItem } from "../entities/OrderItem";
import { Payment, PaymentStatus } from "../entities/Payment";
import { AppError } from "../middleware/error.middleware";
import { UserRole } from "../entities/User";

// Buyer: get their orders
export async function getMyOrders(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = (req as any).user.id;

    const orders = await AppDataSource.getRepository(Order).find({
      where: { user: { id: userId } },
      relations: ["items", "items.book", "payment"],
      order: { createdAt: "DESC" },
    });

    res.json({
      status: "success",
      data: orders.map((order) => ({
        orderId: order.id,
        totalAmount: order.totalAmount,
        status: order.status,
        items: order.items.map((item) => ({
          title: item.book.title,
          quantity: item.quantity,
          price: item.price,
        })),
        paymentStatus: order.payment?.paymentStatus || "PENDING",
        createdAt: order.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
}

// Admin: get all orders
export async function getAllOrders(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userRole = (req as any).user.role;

    if (userRole !== UserRole.ADMIN) {
      throw new AppError("Forbidden", 403);
    }

    const orders = await AppDataSource.getRepository(Order).find({
      relations: ["user", "items", "items.book", "payment"],
      order: { createdAt: "DESC" },
    });

    res.json({
      status: "success",
      data: orders.map((order) => ({
        orderId: order.id,
        buyerEmail: order.user.email,
        totalAmount: order.totalAmount,
        status: order.status,
        items: order.items.map((item) => ({
          title: item.book.title,
          quantity: item.quantity,
          price: item.price,
        })),
        paymentStatus: order.payment?.paymentStatus || "PENDING",
        createdAt: order.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
}
export async function checkout(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const { items, paymentMethod } = req.body;

    if (!items || items.length === 0) {
      throw new AppError("No items provided or out of stock", 400);
    }

    await AppDataSource.transaction(async (manager) => {
      let totalAmount = 0;
      const orderItems: OrderItem[] = [];

  
      for (const item of items) {
        const book = await manager.findOne(Book, {
          where: { id: item.bookId },
          lock: { mode: "pessimistic_write" }, 
        });

        if (!book) throw new AppError(`Book not found`, 404);
        if (book.stock < item.quantity)
          throw new AppError(`${book.title} is out of stock`, 400);

        totalAmount += Number(book.price) * item.quantity;

        // Reduce stock
        book.stock -= item.quantity;
        await manager.save(book);

        const orderItem = manager.create(OrderItem, {
          book,
          quantity: item.quantity,
          price: book.price,
        });
        orderItems.push(orderItem);
      }

      // Create order (lock not needed)
      const order = manager.create(Order, {
        user: { id: userId },
        totalAmount,
        status: OrderStatus.PAID,
      });
      await manager.save(order);

      // Attach order items
      for (const item of orderItems) {
        item.order = order;
        await manager.save(item);
      }

      // Create payment
      const payment = manager.create(Payment, {
        order,
        paymentMethod,
        paymentStatus: PaymentStatus.SUCCESS,
        transactionId: "TXN_" + Date.now(),
      });
      await manager.save(payment);

      res.status(201).json({
        status: "success",
        message: "Order placed successfully",
        data: { orderId: order.id },
        totalAmount,
      });
    });
  } catch (err) {
    next(err);
  }
}

// Cancel Order
export async function cancelOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const userRole = (req as any).user.role;
    const { orderId } = req.params;

    await AppDataSource.transaction(async (manager) => {
      const order = await manager.findOne(Order, {
        where: { id: orderId },
        lock: { mode: "pessimistic_write" }, 
      });

      if (!order) throw new AppError("Order not found", 404);

      // Check permission
      if (userRole !== UserRole.ADMIN && order.user.id !== userId) {
        throw new AppError("Forbidden", 403);
      }

      if (order.status === OrderStatus.CANCELLED) {
        throw new AppError("Order is already cancelled", 400);
      }

      // Load items and books separately 
      const items = await manager.find(OrderItem, {
        where: { order: { id: orderId } },
        relations: ["book"],
      });

      const payment = await manager.findOne(Payment, {
        where: { order: { id: orderId } },
      });

      // Restore stock
      for (const item of items) {
        const book = item.book;
        book.stock += item.quantity;
        await manager.save(book);
      }

      // Update order status
      order.status = OrderStatus.CANCELLED;
      await manager.save(order);

      // Refund payment if already paid
      if (payment && payment.paymentStatus === PaymentStatus.SUCCESS) {
        payment.paymentStatus = PaymentStatus.REFUNDED;
        await manager.save(payment);
      }

      res.json({
        status: "success",
        message: "Order cancelled and stock restored",
        orderId: order.id,
      });
    });
  } catch (err) {
    next(err);
  }
}
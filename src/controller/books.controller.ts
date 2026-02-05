import { Request, Response, NextFunction } from "express";
import { AppDataSource } from "../data-source";
import { Book } from "../entities/Book";

export async function getAllBooks(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const books = await AppDataSource.getRepository(Book)
      .createQueryBuilder("book")
      .where("book.stock > 0")
      .orderBy("book.createdAt", "DESC")
      .getMany();

    res.json({
      status: "success",
      data: books,
    });
  } catch (err) {
    next(err);
  }
}

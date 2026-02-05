import { Request, Response, NextFunction } from "express";

export class AppError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  
  const status = err.statusCode || 500;
  const message = err.message || "Something went wrong";

  res.status(status).json({
    status: "error",
    message,
  });
}

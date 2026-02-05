import express from "express";
import { AppDataSource } from "./data-source";
import authRoutes from "./routes/auth.routes";
import orderRoutes from "./routes/order.routes";
import bookRoutes from "./routes/books.routes";
import { errorHandler } from "./middleware/error.middleware";
const app = express();
app.use(express.json());
app.use("/auth", authRoutes);
app.use("/orders", orderRoutes);
app.use("/books", bookRoutes);
app.use(errorHandler);

const port = 5000;
AppDataSource.initialize()
  .then(() => {
    console.log("Database connected successfully");
    app.listen(port, () => console.log(`Server running on port ${port} `));
  })
  .catch((err) => {
    console.error("Database connection failed", err);
  });

import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import userRoutes from "./routes/user.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import storeRoutes from "./routes/store.routes.js";
import productRoutes from "./routes/product.routes.js";
import orderRoutes from "./routes/order.routes.js";
import paymentRoutes from "./routes/payment.routes.js";
import applicationRoutes from "./routes/application.routes.js";
import reviewRoutes from "./routes/review.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import settlementRoutes from "./routes/settlement.routes.js";
import errorHandler, { notFound } from "./middlewares/errorHandler.middleware.js";
import { apiLimiter } from "./middlewares/rateLimit.middleware.js";

const app = express();

// Needed for correct client IPs when running behind a reverse proxy (e.g. in production).
app.set("trust proxy", 1);

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json());

app.use("/api", apiLimiter);

app.use("/api/users", userRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/stores", storeRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/settlements", settlementRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Store API is running' });
});

app.use(errorHandler);
// app.use(notFound);

export default app;
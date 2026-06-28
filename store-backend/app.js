import express from 'express';
import cors from 'cors';
import userRoutes from "./routes/user.routes.js";
import errorHandler, { notFound } from "./middlewares/errorHandler.middleware.js";

const app = express();

app.use(cors());
app.use(express.json());

// app.use(notFound);
app.use(errorHandler);

app.use("/api/users", userRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Store API is running' });
});


export default app;
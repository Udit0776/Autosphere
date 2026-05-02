import express, { type Application } from "express";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import cors from "cors"; // Use import instead of require
import path from "path";
import morgan from 'morgan';
import { connectDb } from "./config/database.js";
import authRouter from "./routes/auth.routes.js";
import userRouter from "./routes/user.routes.js";
import vehicleRouter from "./routes/vehcile.routes.js";
import serviceRouter from "./routes/service.routes.js";

const app: Application = express();
const PORT: number = 3000;

dotenv.config({
  path: path.resolve(process.cwd(), "src/config/config.env"),
});

app.use(morgan('dev'))
app.use(cors({
  origin: 'http://localhost:5173', // Matches your Vite frontend URL
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(cookieParser());

// Routes
app.use("/api/auth", authRouter);
app.use("/api/user", userRouter);
app.use("/api/vehicles", vehicleRouter);
app.use("/api/services", serviceRouter);

connectDb().then(() => {
    console.log("Database connected successfully");
    app.listen(PORT, () => {
        console.log(`Server listening at http://localhost:${PORT}`);
    });
}).catch(err => {
    console.error("Database connection failed:", err);
});
import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import authRouter from "./routes/auth";
import tenantRouter from "./routes/tenant";
import menuRouter from "./routes/menu";
import sessionRouter from "./routes/session";
import orderRouter from "./routes/order";
import dashboardRouter from "./routes/dashboard";
import qrRouter from "./routes/qr";
import tableRouter from "./routes/table";
import invoiceRouter from "./routes/invoice";
import { errorHandler } from "./middleware/errorHandler";

dotenv.config();

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", authRouter);
app.use("/api/tenants", tenantRouter);
app.use("/api/menu", menuRouter);
app.use("/api/sessions", sessionRouter);
app.use("/api/orders", orderRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/qr", qrRouter);
app.use("/api/tables", tableRouter);
app.use("/api/invoices", invoiceRouter);

app.use(errorHandler);

export default app;

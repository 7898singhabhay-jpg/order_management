import dotenv from "dotenv";
import app from "./app";
import { createServer } from "http";
import { Server } from "socket.io";

dotenv.config();

const port = process.env.PORT ? Number(process.env.PORT) : 4000;
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);
  socket.on("join-branch", (branchId: string) => {
    socket.join(branchId);
  });
});

app.set("io", io);

httpServer.listen(port, () => {
  console.log(`SROT backend listening on http://localhost:${port}`);
});

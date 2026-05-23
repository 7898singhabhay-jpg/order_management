import { Router } from "express";
import { prisma } from "../utils/prisma";
import { protect } from "../middleware/auth";

const router = Router();

router.post("/create", async (req, res, next) => {
  try {
    const { tenantId, branchId, tableNumber, customerName, mobileNumber } = req.body;
    const table = await prisma.table.findFirst({ where: { branchId, number: tableNumber, deletedAt: null } });
    if (!table) return res.status(404).json({ message: "Table not found" });

    const existing = await prisma.customerSession.findFirst({
      where: {
        branchId,
        tableId: table.id,
        status: "ACTIVE",
        deletedAt: null,
      },
    });
    if (existing) {
      return res.json({ session: existing, message: "Resume existing session" });
    }

    const session = await prisma.customerSession.create({
      data: {
        tenantId,
        branchId,
        tableId: table.id,
        customerName,
        mobileNumber,
      },
    });
    await prisma.table.update({ where: { id: table.id }, data: { status: "OCCUPIED" } });
    res.json({ session });
  } catch (error) {
    next(error);
  }
});

router.get("/branch/:branchId/active", protect, async (req, res, next) => {
  try {
    const sessions = await prisma.customerSession.findMany({
      where: { branchId: req.params.branchId, status: "ACTIVE", deletedAt: null },
      include: { table: true, orders: { include: { orderItems: true } } },
    });
    res.json({ sessions });
  } catch (error) {
    next(error);
  }
});

router.get("/:sessionId", async (req, res, next) => {
  try {
    const session = await prisma.customerSession.findUnique({
      where: { id: req.params.sessionId },
      include: { orders: { include: { orderItems: true } } },
    });
    if (!session) return res.status(404).json({ message: "Session not found" });
    res.json({ session });
  } catch (error) {
    next(error);
  }
});

export default router;

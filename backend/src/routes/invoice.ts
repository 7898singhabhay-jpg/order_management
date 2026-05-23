import { Router } from "express";
import { prisma } from "../utils/prisma";
import { protect } from "../middleware/auth";

const router = Router();

router.post("/create", protect, async (req, res, next) => {
  try {
    const { sessionId, paymentMethod, discount = 0 } = req.body;
    const session = await prisma.customerSession.findUnique({
      where: { id: sessionId },
      include: { orders: { include: { orderItems: true } } },
    });
    if (!session) return res.status(404).json({ message: "Session not found" });
    const total = session.orders.reduce((sum, order) => sum + order.totalAmount, 0);
    const tax = session.orders.reduce((sum, order) => sum + order.taxAmount, 0);
    const finalAmount = Number((total - discount).toFixed(2));

    const invoice = await prisma.invoice.create({
      data: {
        sessionId,
        amount: total,
        taxAmount: tax,
        discount,
        finalAmount,
        method: paymentMethod,
      },
    });

    await prisma.customerSession.update({ where: { id: sessionId }, data: { status: "CLOSED", closedAt: new Date() } });
    await prisma.table.update({ where: { id: session.tableId }, data: { status: "AVAILABLE" } });

    res.json({ invoice });
  } catch (error) {
    next(error);
  }
});

router.get("/session/:sessionId", protect, async (req, res, next) => {
  try {
    const invoice = await prisma.invoice.findFirst({
      where: { sessionId: req.params.sessionId },
      orderBy: { issuedAt: "desc" },
      include: {
        session: {
          include: {
            table: true,
            orders: {
              include: {
                orderItems: { include: { menuItem: true } },
              },
            },
          },
        },
      },
    });
    if (!invoice) return res.status(404).json({ message: "Invoice not found" });
    res.json({ invoice });
  } catch (error) {
    next(error);
  }
});

export default router;

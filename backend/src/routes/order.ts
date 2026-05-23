import { Router } from "express";
import { prisma } from "../utils/prisma";
import { protect } from "../middleware/auth";

const router = Router();

router.post("/create", async (req, res, next) => {
  try {
    const { sessionId, items, taxRate } = req.body;
    const session = await prisma.customerSession.findUnique({ where: { id: sessionId } });
    if (!session || session.status !== "ACTIVE") return res.status(400).json({ message: "Active session required" });

    const orderItems = await Promise.all(
      items.map(async (item: any) => {
        const menuItem = await prisma.menuItem.findUnique({ where: { id: item.menuItemId } });
        if (!menuItem) throw new Error("Menu item not found");
        return {
          menuItemId: menuItem.id,
          quantity: item.quantity,
          note: item.note || "",
          unitPrice: menuItem.price,
        };
      })
    );

    const subtotal = orderItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const tax = Number(((taxRate ?? 0.05) * subtotal).toFixed(2));
    const total = Number((subtotal + tax).toFixed(2));

    const order = await prisma.order.create({
      data: {
        sessionId,
        totalAmount: total,
        taxAmount: tax,
        orderItems: { create: orderItems },
      },
      include: { session: { include: { table: true } }, orderItems: { include: { menuItem: true } } },
    });

    const io = req.app.get("io");
    if (io) io.to(session.branchId).emit("new-order", { order });

    res.json({ order });
  } catch (error) {
    next(error);
  }
});

router.get("/branch/:branchId", protect, async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      where: { session: { branchId: req.params.branchId } },
      include: { session: { include: { table: true } }, orderItems: { include: { menuItem: true } } },
      orderBy: { createdAt: "desc" },
    });
    res.json({ orders });
  } catch (error) {
    next(error);
  }
});

router.patch("/:orderId/status", protect, async (req, res, next) => {
  try {
    const { status } = req.body;
    const order = await prisma.order.update({ where: { id: req.params.orderId }, data: { status } });
    res.json({ order });
  } catch (error) {
    next(error);
  }
});

export default router;

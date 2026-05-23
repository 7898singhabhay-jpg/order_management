import { Router } from "express";
import { prisma } from "../utils/prisma";
import { protect } from "../middleware/auth";

const router = Router();

router.get("/branch/:branchId/overview", protect, async (req, res, next) => {
  try {
    const activeOrders = await prisma.order.count({ where: { session: { branchId: req.params.branchId, status: "ACTIVE" } } });
    const activeSessions = await prisma.customerSession.count({ where: { branchId: req.params.branchId, status: "ACTIVE" } });
    const latestOrders = await prisma.order.findMany({
      where: { session: { branchId: req.params.branchId } },
      include: { session: true, orderItems: { include: { menuItem: true } } },
      orderBy: { createdAt: "desc" },
      take: 10,
    });
    res.json({ activeOrders, activeSessions, latestOrders });
  } catch (error) {
    next(error);
  }
});

export default router;

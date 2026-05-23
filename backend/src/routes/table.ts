import { Router } from "express";
import { prisma } from "../utils/prisma";
import { protect } from "../middleware/auth";

const router = Router();

router.get("/branch/:branchId", protect, async (req, res, next) => {
  try {
    const tables = await prisma.table.findMany({
      where: { branchId: req.params.branchId, deletedAt: null },
      orderBy: { number: "asc" },
    });
    res.json({ tables });
  } catch (error) {
    next(error);
  }
});

router.post("/branch/:branchId", protect, async (req, res, next) => {
  try {
    const { number, description } = req.body;
    const table = await prisma.table.create({
      data: { branchId: req.params.branchId, number, description },
    });
    res.json({ table });
  } catch (error) {
    next(error);
  }
});

export default router;

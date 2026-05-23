import { Router } from "express";
import { prisma } from "../utils/prisma";
import { protect } from "../middleware/auth";

const router = Router();

router.get("/branch/:branchId/categories", async (req, res, next) => {
  try {
    const categories = await prisma.menuCategory.findMany({
      where: { branchId: req.params.branchId, deletedAt: null },
      orderBy: { sortOrder: "asc" },
      include: { items: { where: { deletedAt: null, available: true }, orderBy: { sortOrder: "asc" } } },
    });
    res.json({ categories });
  } catch (error) {
    next(error);
  }
});

router.post("/branch/:branchId/category", protect, async (req, res, next) => {
  try {
    const { name, description, sortOrder } = req.body;
    const category = await prisma.menuCategory.create({
      data: { branchId: req.params.branchId, name, description, sortOrder: sortOrder || 0 },
    });
    res.json({ category });
  } catch (error) {
    next(error);
  }
});

router.post("/branch/:branchId/item", protect, async (req, res, next) => {
  try {
    const { categoryId, name, description, imageUrl, price, isVeg, available, sortOrder } = req.body;
    const item = await prisma.menuItem.create({
      data: {
        branchId: req.params.branchId,
        categoryId,
        name,
        description,
        imageUrl,
        price,
        isVeg,
        available: available ?? true,
        sortOrder: sortOrder ?? 0,
      },
    });
    res.json({ item });
  } catch (error) {
    next(error);
  }
});

export default router;

import { Router } from "express";
import { prisma } from "../utils/prisma";
import { protect, authorize } from "../middleware/auth";

const router = Router();

router.get("/", protect, authorize("SUPER_ADMIN"), async (req, res, next) => {
  try {
    const tenants = await prisma.tenant.findMany({ where: { deletedAt: null } });
    res.json({ tenants });
  } catch (error) {
    next(error);
  }
});

router.post("/", protect, authorize("SUPER_ADMIN"), async (req, res, next) => {
  try {
    const { name, slug, logoUrl, address, phone, plan, branchName, branchLocation } = req.body;
    const tenant = await prisma.tenant.create({
      data: {
        name,
        slug,
        logoUrl,
        address,
        phone,
        plan,
        branches: {
          create: { name: branchName, location: branchLocation },
        },
      },
      include: { branches: true },
    });
    res.json({ tenant });
  } catch (error) {
    next(error);
  }
});

export default router;

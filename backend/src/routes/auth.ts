import { Router } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../utils/prisma";
import { signToken } from "../utils/jwt";
import { protect } from "../middleware/auth";

const router = Router();

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password, tenantId, branchId, role } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, password: hashed, tenantId, branchId, role },
    });
    const token = signToken({ id: user.id, role: user.role, tenantId: user.tenantId, branchId: user.branchId });
    res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role }, token });
  } catch (error) {
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: "Invalid credentials" });
    const token = signToken({ id: user.id, role: user.role, tenantId: user.tenantId, branchId: user.branchId });
    res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role }, token });
  } catch (error) {
    next(error);
  }
});

router.get("/me", protect, async (req, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    res.json({ user });
  } catch (error) {
    next(error);
  }
});

export default router;

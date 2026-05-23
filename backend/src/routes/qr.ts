import { Router } from "express";
import QRCode from "qrcode";

const router = Router();

router.get("/generate", async (req, res, next) => {
  try {
    const { tenantId, branchId, tableNumber } = req.query;
    if (!tenantId || !branchId || !tableNumber) {
      return res.status(400).json({ message: "tenantId, branchId and tableNumber are required" });
    }
    const payload = { tenantId, branchId, tableNumber };
    const url = `${process.env.FRONTEND_URL || "http://localhost:3000"}/qr?tenantId=${tenantId}&branchId=${branchId}&tableNumber=${tableNumber}`;
    const svg = await QRCode.toString(url.toString(), { type: "svg" });
    res.json({ url, svg });
  } catch (error) {
    next(error);
  }
});

export default router;

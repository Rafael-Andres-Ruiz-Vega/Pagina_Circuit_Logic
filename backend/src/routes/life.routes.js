import { Router } from "express";
import { getEquipmentLife, getEquipmentLifePDF } from "../controllers/life.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";

const router = Router();

// JSON normal
router.get("/:serial", authMiddleware, getEquipmentLife);

// PDF
router.get("/:serial/pdf", authMiddleware, getEquipmentLifePDF);

export default router;
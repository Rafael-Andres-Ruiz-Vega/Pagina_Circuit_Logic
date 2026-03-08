import { Router } from "express";
import { createMaintenance, getMaintenances } from "../controllers/maintenance.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";

const router = Router();

// Solo admin puede crear y ver mantenimientos
router.post("/", authMiddleware, createMaintenance);
router.get("/", authMiddleware, getMaintenances);

export default router;
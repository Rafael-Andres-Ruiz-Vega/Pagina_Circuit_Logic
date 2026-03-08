import { Router } from "express";
import { createClient, getClients } from "../controllers/clients.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/", authMiddleware, createClient);
router.get("/", authMiddleware, getClients);

export default router;
import { Router } from "express";
import { login, register, registerAdmin } from "../controllers/auth.controller.js";
import { authMiddleware, adminMiddleware } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);

// 🔐 Ruta protegida solo admin
router.post(
  "/register-admin",
  authMiddleware,
  adminMiddleware,
  registerAdmin
);

export default router;
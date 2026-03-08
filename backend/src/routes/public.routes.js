import { Router } from "express";
import {
  getPublicEquipmentLife,
  downloadEquipmentLifePDF
} from "../controllers/public.controller.js";

const router = Router();

// 🔹 Consultar hoja de vida pública de un equipo
router.get("/life/:serial", getPublicEquipmentLife);

// 🔹 Descargar PDF de la hoja de vida
router.get("/life/:serial/pdf", downloadEquipmentLifePDF);

export default router;
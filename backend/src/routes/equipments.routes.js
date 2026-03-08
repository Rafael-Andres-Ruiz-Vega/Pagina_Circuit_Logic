import { Router } from "express";
import { 
  createEquipment, 
  getEquipments, 
  getRentalEquipments,
  rentEquipment,
  freeEquipment
} from "../controllers/equipments.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/upload.middleware.js";

const router = Router();

// Subir hasta 5 imágenes por equipo
router.post("/", authMiddleware, upload.array("images", 5), createEquipment);
router.get("/", authMiddleware, getEquipments);
router.get("/rentals", authMiddleware, getRentalEquipments);
router.put("/rent/:serial", authMiddleware, rentEquipment);
router.put("/free/:serial", authMiddleware, freeEquipment);

export default router;
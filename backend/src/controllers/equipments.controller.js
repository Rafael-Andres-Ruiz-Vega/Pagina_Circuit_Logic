import Equipment from "../models/Equipment.js";

/* =========================
CREAR EQUIPO CON VARIAS IMÁGENES
========================= */
export const createEquipment = async (req, res) => {
  try {
    const { serial, brand, model, client, forRent, rentStatus } = req.body;

    // Verificar si el serial ya existe
    const existing = await Equipment.findOne({ serial });
    if (existing) {
      return res.status(400).json({ message: "El serial ya existe" });
    }

    // Guardar todas las imágenes subidas
    const images = req.files
      ? req.files.map(file => `/uploads/equipments/${file.filename}`)
      : [];

    const newEquipment = await Equipment.create({
      serial,
      brand,
      model,
      images: images, 
      client: client || null,
      forRent: forRent === "true",
      rentStatus: rentStatus || "available"
    });

    res.json(newEquipment);
  } catch (error) {
    res.status(500).json({ message: error.message || "Error al crear equipo" });
  }
};

/* =========================
LISTAR EQUIPOS
========================= */
export const getEquipments = async (req, res) => {
  try {
    const equipments = await Equipment.find().populate("client");
    res.json(equipments);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener equipos" });
  }
};

import fs from "fs";
import path from "path";

/* =========================
AGREGAR NUEVAS IMÁGENES A EQUIPO
========================= */
export const addImagesToEquipment = async (req, res) => {
  try {
    const { serial } = req.params;

    const equipment = await Equipment.findOne({ serial });
    if (!equipment) {
      return res.status(404).json({ message: "Equipo no encontrado" });
    }

    const newImages = req.files
      ? req.files.map(file => `/uploads/equipments/${file.filename}`)
      : [];

    equipment.images = [...equipment.images, ...newImages];

    await equipment.save();

    res.json({ message: "Imágenes agregadas correctamente", images: equipment.images });

  } catch (error) {
    res.status(500).json({ message: "Error al agregar imágenes" });
  }
};


/* =========================
ELIMINAR UNA IMAGEN
========================= */
export const deleteImageFromEquipment = async (req, res) => {
  try {
    const { serial } = req.params;
    const { imagePath } = req.body;

    const equipment = await Equipment.findOne({ serial });
    if (!equipment) {
      return res.status(404).json({ message: "Equipo no encontrado" });
    }

    // Eliminar del array en Mongo
    equipment.images = equipment.images.filter(img => img !== imagePath);

    await equipment.save();

    // Eliminar archivo físico
    const fullPath = path.join(process.cwd(), imagePath);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }

    res.json({ message: "Imagen eliminada correctamente" });

  } catch (error) {
    res.status(500).json({ message: "Error al eliminar imagen" });
  }
};

  /* =========================
  OBTENER EQUIPOS DE ALQUILER
  ========================= */
  export const getRentalEquipments = async (req, res) => {
  try {

    const equipments = await Equipment.find({ forRent: true });

    res.json(equipments);

  } catch (error) {
    res.status(500).json({ message: "Error al obtener equipos de alquiler" });
  }
};
/* =========================
ALQUILAR EQUIPO
========================= */
export const rentEquipment = async (req, res) => {
  try {

    const { serial } = req.params;

    const equipment = await Equipment.findOne({ serial });

    if (!equipment) {
      return res.status(404).json({ message: "Equipo no encontrado" });
    }

    if (!equipment.forRent) {
      return res.status(400).json({ message: "Este equipo no es de alquiler" });
    }

    if (equipment.rentStatus === "occupied") {
      return res.status(400).json({ message: "El equipo ya está alquilado" });
    }

    equipment.rentStatus = "occupied";

    await equipment.save();

    res.json({ message: "Equipo alquilado correctamente" });

  } catch (error) {
    res.status(500).json({ message: "Error al alquilar equipo" });
  }
};


/* =========================
LIBERAR EQUIPO
========================= */
export const freeEquipment = async (req, res) => {
  try {

    const { serial } = req.params;

    const equipment = await Equipment.findOne({ serial });

    if (!equipment) {
      return res.status(404).json({ message: "Equipo no encontrado" });
    }

    equipment.rentStatus = "available";

    await equipment.save();

    res.json({ message: "Equipo liberado correctamente" });

  } catch (error) {
    res.status(500).json({ message: "Error al liberar equipo" });
  }
};
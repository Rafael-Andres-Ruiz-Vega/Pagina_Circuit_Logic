import Maintenance from "../models/Maintenance.js";
import Equipment from "../models/Equipment.js";

/* ===============================
   CREAR MANTENIMIENTO (ADMIN)
================================ */
export const createMaintenance = async (req, res) => {
  try {
    const {
      serial,
      dateIn,
      failure,
      diagnosis,
      workDone,
      technician,
    } = req.body;

    // Buscar equipo por serial
    const equipment = await Equipment.findOne({ serial });
    if (!equipment) {
      return res.status(404).json({ message: "Equipo no encontrado" });
    }

    const maintenance = new Maintenance({
      equipment: equipment._id,
      dateIn,
      failure,
      diagnosis,
      workDone,
      technician,
    });

    await maintenance.save();

    res.status(201).json({
      message: "Mantenimiento creado correctamente",
      maintenance,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error al crear mantenimiento",
    });
  }
};

/* ===============================
   OBTENER TODOS LOS MANTENIMIENTOS (ADMIN)
================================ */
export const getMaintenances = async (req, res) => {
  try {
    const maintenances = await Maintenance.find()
      .populate("equipment")
      .sort({ createdAt: -1 });

    res.json(maintenances);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error al obtener mantenimientos",
    });
  }
};
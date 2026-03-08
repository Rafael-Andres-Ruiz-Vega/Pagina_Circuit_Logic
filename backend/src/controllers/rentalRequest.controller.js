import RentalRequest from "../models/RentalRequest.js";
import Equipment from "../models/Equipment.js";
import Client from "../models/Client.js";

/* =========================
CLIENTE SOLICITA ALQUILER
========================= */
export const createRentalRequest = async (req, res) => {

  try {

    const { equipmentId } = req.body;

    const client = await Client.findOne({ user: req.user.id });

    if (!client) {
      return res.status(404).json({ message: "Cliente no encontrado" });
    }

    const equipment = await Equipment.findById(equipmentId);

    if (!equipment) {
      return res.status(404).json({ message: "Equipo no existe" });
    }

    const request = await RentalRequest.create({
      equipment: equipmentId,
      client: client._id
    });

    res.json({ message: "Solicitud enviada al administrador", request });

  } catch (error) {
    res.status(500).json({ message: "Error al crear solicitud" });
  }

};


/* =========================
ADMIN VE SOLICITUDES
========================= */
export const getRentalRequests = async (req, res) => {

  try {

const requests = await RentalRequest.find()
  .populate("equipment")
  .populate({
    path: "client",
    populate: {
      path: "user",
      select: "name email"
    }
  });
    res.json(requests);

  } catch (error) {
    res.status(500).json({ message: "Error al obtener solicitudes" });
  }

};


/* =========================
ADMIN APRUEBA
========================= */
export const approveRequest = async (req, res) => {

  try {

    const { id } = req.params;

    const request = await RentalRequest.findById(id)
      .populate("equipment");

    if (!request) {
      return res.status(404).json({ message: "Solicitud no encontrada" });
    }

    if (request.equipment.rentStatus === "occupied") {
      return res.json({ message: "El equipo ya está ocupado" });
    }

    request.status = "approved";

    request.equipment.rentStatus = "occupied";

    await request.equipment.save();
    await request.save();

    res.json({ message: "Solicitud aprobada correctamente" });

  } catch (error) {
    res.status(500).json({ message: "Error al aprobar solicitud" });
  }

};

/* =========================
ADMIN RECHAZA
========================= */
export const rejectRequest = async (req, res) => {

  try {

    const { id } = req.params;

    const request = await RentalRequest.findById(id);

    if (!request) {
      return res.status(404).json({ message: "Solicitud no encontrada" });
    }

    request.status = "rejected";

    await request.save();

    res.json({ message: "Solicitud rechazada" });

  } catch (error) {
    res.status(500).json({ message: "Error al rechazar solicitud" });
  }

};
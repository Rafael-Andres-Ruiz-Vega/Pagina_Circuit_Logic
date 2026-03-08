import Equipment from "../models/Equipment.js";
import Maintenance from "../models/Maintenance.js";
import PDFDocument from "pdfkit";
import path from "path";
import fs from "fs";

/* ===============================
   OBTENER HOJA DE VIDA PÚBLICA (CLIENTE)
================================ */
export const getPublicEquipmentLife = async (req, res) => {
  const { serial } = req.params;

  try {
    // Buscar equipo y poblar cliente
    const equipment = await Equipment.findOne({ serial }).populate("client");

    if (!equipment) {
      return res.status(404).json({ message: "Equipo no encontrado" });
    }

    // Obtener mantenimientos relacionados
    const maintenances = await Maintenance.find({
      equipment: equipment._id,
    }).sort({ dateIn: -1 });

    res.json({
      equipment: {
        serial: equipment.serial,
        brand: equipment.brand,
        model: equipment.model,
        images: equipment.images || [],
      },
      client: equipment.client
        ? { name: equipment.client.name, email: equipment.client.email }
        : "No asignado",
      maintenances: maintenances.map((m) => ({
        dateIn: m.dateIn,
        failureReported: m.failureReported,
        diagnosis: m.diagnosis,
        workDone: m.workDone,
        technician: m.technician
      })),
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error del servidor" });
  }
};

/* ===============================
   DESCARGAR HOJA DE VIDA EN PDF
================================ */
export const downloadEquipmentLifePDF = async (req, res) => {
  const { serial } = req.params;

  try {
    const equipment = await Equipment.findOne({ serial }).populate("client");

    if (!equipment) {
      return res.status(404).send("Equipo no encontrado");
    }

    const maintenances = await Maintenance.find({
      equipment: equipment._id,
    }).sort({ dateIn: -1 });

    const doc = new PDFDocument();
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=HojaVida_${serial}.pdf`
    );

    doc.pipe(res);

    doc.fontSize(20).text(`Hoja de vida del equipo: ${serial}`, {
      align: "center",
    });

    doc.moveDown();

    doc.fontSize(14).text(`Marca: ${equipment.brand || "No registrado"}`);
    doc.text(`Modelo: ${equipment.model || "No registrado"}`);
    doc.text(
      `Cliente: ${equipment.client ? equipment.client.name : "No asignado"}`
    );
    doc.moveDown();

    /* 🔥 INSERTAR IMAGEN EN PDF */
    if (equipment.image) {
      const imagePath = path.resolve(equipment.image.replace("/", ""));
      if (fs.existsSync(imagePath)) {
        doc.moveDown();
        doc.image(imagePath, { fit: [300, 300], align: "center" });
        doc.moveDown();
      }
    }

    doc.fontSize(16).text("Mantenimientos:", { underline: true });

    if (maintenances.length === 0) {
      doc.text("No hay mantenimientos registrados");
    } else {
      maintenances.forEach((m, i) => {
        doc.moveDown(0.5);
        doc.text(`${i + 1}. Fecha ingreso: ${m.dateIn.toLocaleDateString()}`);
        doc.text(`   Falla: ${m.failureReported || "No especificada"}`);
        doc.text(`   Diagnóstico: ${m.diagnosis || "No especificado"}`);
        doc.text(`   Trabajo realizado: ${m.workDone || "No especificado"}`);
        doc.text(`   Técnico: ${m.technician || "No asignado"}`);
      });
    }

    doc.end();

  } catch (error) {
    console.error(error);
    res.status(500).send("Error al generar PDF");
  }
};
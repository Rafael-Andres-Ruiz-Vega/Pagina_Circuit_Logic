import Equipment from "../models/Equipment.js";
import Maintenance from "../models/Maintenance.js";
import PDFDocument from "pdfkit";

/* =========================
OBTENER HOJA DE VIDA JSON
========================= */
export const getEquipmentLife = async (req, res) => {
  const { serial } = req.params;

  const equipment = await Equipment.findOne({ serial }).populate("client");
  if (!equipment) return res.status(404).json({ message: "Equipo no encontrado" });

  const maintenances = await Maintenance.find({ equipment: equipment._id }).sort({ dateIn: -1 });

  res.json({ equipment, client: equipment.client, maintenances });
};

/* =========================
GENERAR PDF HOJA DE VIDA CON TODAS LAS IMÁGENES
========================= */
export const getEquipmentLifePDF = async (req, res) => {
  const { serial } = req.params;

  const equipment = await Equipment.findOne({ serial }).populate("client");
  if (!equipment) return res.status(404).json({ message: "Equipo no encontrado" });

  const maintenances = await Maintenance.find({ equipment: equipment._id }).sort({ dateIn: -1 });

  const doc = new PDFDocument({ autoFirstPage: true });
  res.setHeader("Content-Disposition", `attachment; filename=HojaVida-${serial}.pdf`);
  res.setHeader("Content-Type", "application/pdf");

  doc.pipe(res);

  doc.fontSize(20).text("Hoja de Vida del Equipo", { align: "center" });
  doc.moveDown();
  doc.fontSize(14).text(`Serial: ${equipment.serial}`);
  doc.text(`Marca: ${equipment.brand}`);
  doc.text(`Modelo: ${equipment.model}`);
  doc.text(`Cliente: ${equipment.client?.name || "Sin cliente asignado"}`);
  doc.moveDown();

  // Agregar todas las imágenes del equipo
  if (equipment.images && equipment.images.length > 0) {
    doc.fontSize(16).text("Imágenes del equipo:");
    for (const imgPath of equipment.images) {
      try {
        doc.image(`.${imgPath}`, { width: 300, align: "center" });
        doc.moveDown();
      } catch (err) {
        doc.fontSize(12).fillColor("red").text(`Error cargando imagen: ${imgPath}`);
      }
    }
    doc.moveDown();
  }

  doc.fontSize(16).text("Mantenimientos:");
  if (!maintenances || maintenances.length === 0) {
    doc.fontSize(12).text("No hay mantenimientos registrados");
  } else {
    maintenances.forEach((m, i) => {
      doc.fontSize(12).text(`\nMantenimiento #${i + 1}`);
      doc.text(`Fecha ingreso: ${new Date(m.dateIn).toLocaleDateString()}`);
      doc.text(`Falla: ${m.failureReported}`);
      doc.text(`Diagnóstico: ${m.diagnosis}`);
      doc.text(`Trabajo realizado: ${m.workDone}`);
      doc.text(`Técnico: ${m.technician}`);
      doc.moveDown();
    });
  }

  doc.end();
};
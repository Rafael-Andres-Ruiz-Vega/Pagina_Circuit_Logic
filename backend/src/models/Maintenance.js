import mongoose from "mongoose";

const maintenanceSchema = new mongoose.Schema(
  {
    equipment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Equipment",
      required: true,
    },

    dateIn: {
      type: Date,
      default: Date.now,
    },

    failure: {
      type: String,
      default: "No especificada",
    },

    diagnosis: {
      type: String,
      default: "No especificado",
    },

    workDone: {
      type: String,
      default: "No especificado",
    },

    technician: {
      type: String,
      default: "No asignado",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Maintenance", maintenanceSchema);
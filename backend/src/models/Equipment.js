import mongoose from "mongoose";

const equipmentSchema = new mongoose.Schema({
  serial: {
    type: String,
    required: true,
    unique: true
  },
  brand: {
    type: String,
    required: true
  },
  model: {
    type: String,
    required: true
  },
  images: {
    type: [String],
    default: []
  },
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Client",
    required: false,
    default: null
  },

  /* 🔹 NUEVO: para sistema de alquiler */

  forRent: {
    type: Boolean,
    default: false
  },

  rentStatus: {
    type: String,
    enum: ["available", "occupied"],
    default: "available"
  }

}, {
  timestamps: true
});

export default mongoose.model("Equipment", equipmentSchema);
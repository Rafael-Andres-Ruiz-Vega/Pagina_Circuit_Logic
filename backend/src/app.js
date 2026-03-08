import express from "express";
import cors from "cors";
import path from "path";
import authRoutes from "./routes/auth.routes.js";
import clientsRoutes from "./routes/clients.routes.js";
import equipmentsRoutes from "./routes/equipments.routes.js";
import maintenanceRoutes from "./routes/maintenance.routes.js";
import lifeRoutes from "./routes/life.routes.js";
import publicRoutes from "./routes/public.routes.js";
import rentalRequestRoutes from "./routes/rentalRequest.routes.js";

const app = express();

app.use(cors());
app.use(express.json());

// 👇 Servir carpeta uploads
app.use("/uploads", express.static(path.resolve("uploads")));

app.use("/api/auth", authRoutes);
app.use("/api/clients", clientsRoutes);
app.use("/api/equipments", equipmentsRoutes);
app.use("/api/maintenance", maintenanceRoutes);
app.use("/api/life", lifeRoutes);
app.use("/api/public", publicRoutes);
app.use("/api/rental-requests", rentalRequestRoutes)

export default app;
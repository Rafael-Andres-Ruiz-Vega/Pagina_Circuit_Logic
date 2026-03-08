import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";
import { connectDB } from "./config/db.js";


connectDB();

app.listen(3000, () => {
  console.log("Servidor en http://localhost:3000");
});
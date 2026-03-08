import { Router } from "express";
import {
  createRentalRequest,
  getRentalRequests,
  approveRequest,
  rejectRequest
} from "../controllers/rentalRequest.controller.js";

import { authMiddleware } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/", authMiddleware, createRentalRequest);

router.get("/", authMiddleware, getRentalRequests);

router.put("/approve/:id", authMiddleware, approveRequest);

router.put("/reject/:id", authMiddleware, rejectRequest);

export default router;
import express, { Router } from "express";
import {
  createService,
  updateService,
  deleteService,
  allServiceToUser,
  serviceByVehicle
} from "../controllers/service.controller.js";

import { isAuthenticated} from "../middlewares/auth.middleware.js";

const serviceRouter = Router();

serviceRouter.post("/", isAuthenticated, createService);
serviceRouter.get("/", isAuthenticated, allServiceToUser);
serviceRouter.get("/vehicle/:vehicleId", isAuthenticated, serviceByVehicle);
serviceRouter.put("/:id", isAuthenticated, updateService);
serviceRouter.delete("/:id", isAuthenticated, deleteService);

export default serviceRouter;
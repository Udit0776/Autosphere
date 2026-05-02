import { Router } from "express";
import { isAuthenticated } from "../middlewares/auth.middleware.js";
import {
  registerVehicle,
  getUserVehicles,
  getVehicleById,
  updateVehicleById,
  deleteVehicleById
} from "../controllers/vehicle.controller.js";
import upload from "../middlewares/upload.middleware.js";

const vehicleRouter = Router();

/* -------- REGISTER VEHICLE -------- */
// POST /api/vehicles
vehicleRouter.post("/", isAuthenticated, registerVehicle);

/* -------- GET MY VEHICLES -------- */
// GET /api/vehicles
vehicleRouter.get("/", isAuthenticated, getUserVehicles);

/* -------- GET SINGLE VEHICLE -------- */
vehicleRouter.get("/:id", isAuthenticated, getVehicleById);

/* -------- UPDATE SINGLE VEHICLE -------- */
vehicleRouter.put("/:id", isAuthenticated, updateVehicleById);

/* -------- DELETE VEHICLE -------- */
vehicleRouter.delete("/:id", isAuthenticated, deleteVehicleById);

export default vehicleRouter;
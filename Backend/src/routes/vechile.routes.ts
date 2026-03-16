import { Router } from "express";
import { isAuthenticated } from "../middlewares/auth.middleware.js";
import {
  registerVechile,
  getUserVehicles,
  getVehicleById,
  updateVehicleById
} from "../controllers/vechile.controller.js";
import upload from "../middlewares/upload.middleware.js";

const vechileRouter = Router();

/* -------- REGISTER VEHICLE -------- */
// POST /api/vehicles
vechileRouter.post("/", isAuthenticated, registerVechile);

/* -------- GET MY VEHICLES -------- */
// GET /api/vehicles
vechileRouter.get("/", isAuthenticated, getUserVehicles);

/* -------- GET SINGLE VEHICLE -------- */
vechileRouter.get("/:id", isAuthenticated, getVehicleById);

/* -------- UPDATE SINGLE VEHICLE -------- */
vechileRouter.put("/:id", isAuthenticated, updateVehicleById);

export default vechileRouter;
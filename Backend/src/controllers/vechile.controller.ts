import { Response } from "express";
import { AuthRequest } from "../types/auth.request.js";
import Vechile from "../models/vechile.model.js";

/* =========================
   REGISTER VECHILE
========================= */
export const registerVechile = async (req: AuthRequest, res: Response) => {
  try {
    const allowedFields = [
      "brand",
      "model",
      "registrationNumber",
      "fuelType",
      "year",
      "vehicleType",
    ];

    const register: any = {};
    const userId = req.user?.id;

    // 1️⃣ Auth check
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // 2️⃣ Filter allowed fields
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        register[field] = req.body[field];
      }
    });

    // 3️⃣ Required field validation
    if (!register.registrationNumber || !register.brand || !register.model) {
      return res.status(400).json({
        message: "Brand, Model and Registration Number are required",
      });
    }

    // 4️⃣ Normalize registration number
    register.registrationNumber = register.registrationNumber
      .toUpperCase()
      .trim();

    // 5️⃣ Check duplicate vehicle
    const existingVehicle = await Vechile.findOne({
      registrationNumber: register.registrationNumber,
    });

    if (existingVehicle) {
      return res.status(400).json({
        message: "Vehicle already registered",
      });
    }

    // 6️⃣ Create vehicle
    const vehicle = await Vechile.create({
      userId: userId, // Fixed: schema uses 'userId', not 'user'
      ...register,
    });

    return res.status(201).json({
      message: "Vehicle registered successfully",
      vehicle,
    });

  } catch (error) {
    console.error("Register vehicle error:", error);
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

/* =========================
   GET USER VEHICLES
========================= */
export const getUserVehicles = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const vehicles = await Vechile.find({ userId }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: vehicles.length,
      vehicles,
    });
  } catch (error) {
    console.error("Get user vehicles error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   GET VEHICLE BY ID
========================= */
export const getVehicleById = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const vehicle = await Vechile.findOne({ _id: id, userId });

    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }

    return res.status(200).json({
      success: true,
      vehicle,
    });
  } catch (error) {
    console.error("Get vehicle by ID error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

/* =========================
 UPDATE VEHICLE BY ID
========================= */
export const updateVehicleById = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const allowedFields = [
      "brand",
      "model",
      "fuelType",
      "year",
      "vehicleType",
      "color",
      "insuranceExpiry",
    ];

    const update: any = {};

    // Filter allowed fields
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        update[field] = req.body[field];
      }
    });

    // Prevent empty update
    if (Object.keys(update).length === 0) {
      return res.status(400).json({
        message: "No valid fields provided for update",
      });
    }

    // Check ownership
    const vehicle = await Vechile.findOne({
      _id: id,
      userId: userId, // Fixed: schema uses 'userId'
    });

    if (!vehicle) {
      return res.status(404).json({
        message: "Vehicle not found or not authorized",
      });
    }

    const updatedVehicle = await Vechile.findByIdAndUpdate(
      id,
      update,
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      vehicle: updatedVehicle,
    });

  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

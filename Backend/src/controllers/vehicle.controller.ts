import { Response } from "express";
import { AuthRequest } from "../types/auth.request.js";
import Vehicle from "../models/vehicle.model.js";
import vechileDocumentModel from "../models/vechile-document.model.js";

/* =========================
   REGISTER VECHILE
========================= */
export const registerVehicle = async (req: AuthRequest, res: Response) => {
  try {

    const allowedFields = [
      "brand",
      "model",
      "registrationNumber",
      "fuelType",
      "year",
      "vehicleType",
      "color"
    ];

    const vehicleData: any = {};
    const userId = req.user?.id;

    /* =========================
       1️⃣ AUTH CHECK
    ========================= */
    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized"
      });
    }

    /* =========================
       2️⃣ FILTER ALLOWED FIELDS
    ========================= */
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        vehicleData[field] = req.body[field];
      }
    });

    /* =========================
       3️⃣ REQUIRED FIELD VALIDATION
    ========================= */
    if (
      !vehicleData.brand ||
      !vehicleData.model ||
      !vehicleData.registrationNumber
    ) {
      return res.status(400).json({
        message: "Brand, model and registration number are required"
      });
    }

    /* =========================
       4️⃣ NORMALIZE REG NUMBER
    ========================= */
    let regNumber = vehicleData.registrationNumber
      .toUpperCase()
      .replace(/\s+/g, " ")
      .trim();

    /* =========================
       5️⃣ VEHICLE NUMBER VALIDATION
       Supports:
       HR26AB1234
       DL8CAF5678
       22 BH 0000 AA
    ========================= */

    const standardRegex = /^[A-Z]{2}[0-9]{1,2}[A-Z]{1,3}[0-9]{4}$/;
    const bhRegex = /^[0-9]{2}\s?BH\s?[0-9]{4}\s?[A-Z]{2}$/;

    if (!standardRegex.test(regNumber) && !bhRegex.test(regNumber)) {
      return res.status(400).json({
        message:
          "Invalid vehicle registration number. Example: HR26AB1234 or 22 BH 0000 AA"
      });
    }

    vehicleData.registrationNumber = regNumber;

    /* =========================
       6️⃣ CHECK DUPLICATE VEHICLE
    ========================= */

    const existingVehicle = await Vehicle.findOne({
      registrationNumber: regNumber
    });

    if (existingVehicle) {
      return res.status(400).json({
        message: "Vehicle already registered"
      });
    }

    /* =========================
       7️⃣ CREATE VEHICLE
    ========================= */

    const vehicle = await Vehicle.create({
      userId,
      ...vehicleData
    });

    /* =========================
       8️⃣ SUCCESS RESPONSE
    ========================= */

    return res.status(201).json({
      success: true,
      message: "Vehicle registered successfully",
      vehicle
    });

  } catch (error) {

    console.error("Register vehicle error:", error);

    return res.status(500).json({
      message: "Something went wrong"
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

    const vehicles = await Vehicle.find({ userId }).sort({ createdAt: -1 });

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

    const vehicle = await Vehicle.findOne({ _id: id, userId });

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
    const vehicle = await Vehicle.findOne({
      _id: id,
      userId: userId, // Fixed: schema uses 'userId'
    });

    if (!vehicle) {
      return res.status(404).json({
        message: "Vehicle not found or not authorized",
      });
    }

    const updatedVehicle = await Vehicle.findByIdAndUpdate(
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


/* =========================
 DELETE VEHICLE BY ID
========================= */
export const deleteVehicleById = async(req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if(!userId) {
      return res.status(401).json({
        message: "Unauthorized!"
      })
    }

    const vehicle = Vehicle.findOne(
      {
        _id: id,
        userId: userId,
      }
    )

    if(!vehicle) {
      return res.status(404).json({
        message: "Vechile Not Found"
      })
    }

    await vehicle.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Vehicle Delete Successfully"
    })
  } catch (error) {
    console.error("Vehicle Delete Error: ", error);
    return res.status(500).json({
      message: "Something Went Wrong"
    })
  }
}
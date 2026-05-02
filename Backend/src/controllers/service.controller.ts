// vehicleId
// serviceType
// serviceDate
// cost
// notes

import { Response } from "express";
import { AuthRequest } from "../types/auth.request.js";
import Vehicle from "../models/vehicle.model.js";
import Service from "../models/service.model.js";

/* =========================
   CREATE SERVICE
========================= */
export const createService = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const {
      vehicleId,
      serviceType,
      serviceDate,
      cost,
      serviceCenter,
      notes,
    } = req.body;

    // Validate required fields
    if (!vehicleId || !serviceType || !serviceDate || cost === undefined) {
      return res.status(400).json({
        message: "vehicleId, serviceType, serviceDate and cost are required",
      });
    }

    // Validate cost
    if (cost < 0) {
      return res.status(400).json({
        message: "Cost cannot be negative",
      });
    }

    // Validate date
    if (new Date(serviceDate) > new Date()) {
      return res.status(400).json({
        message: "Service date cannot be in the future",
      });
    }

    // Check vehicle ownership
    const vehicle = await Vehicle.findOne({
      _id: vehicleId,
      userId,
    });

    if (!vehicle) {
      return res.status(404).json({
        message: "Vehicle not found or not authorized",
      });
    }

    const service = await Service.create({
      userId,
      vehicleId,
      serviceType,
      serviceDate,
      cost,
      serviceCenter,
      notes,
    });

    return res.status(201).json({
      success: true,
      message: "Service created successfully",
      service,
    });

  } catch (error) {
    console.error("Service Creation Failed:", error);
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

/* =========================
   GET ALL SERVICES (USER)
========================= */
export const allServiceToUser = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const services = await Service.find({ userId })
      .populate("vehicleId")
      .sort({ serviceDate: -1 });

    return res.status(200).json({
      success: true,
      count: services.length,
      services,
    });

  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

/* =========================
   GET SERVICES BY VEHICLE
========================= */
export const serviceByVehicle = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { vehicleId } = req.params;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    // Check vehicle ownership
    const vehicle = await Vehicle.findOne({
      _id: vehicleId,
      userId,
    });

    if (!vehicle) {
      return res.status(404).json({
        message: "Vehicle not found or not authorized",
      });
    }

    const services = await Service.find({
      userId,
      vehicleId,
    }).sort({ serviceDate: -1 });

    return res.status(200).json({
      success: true,
      services,
    });

  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

/* =========================
   UPDATE SERVICE
========================= */
export const updateService = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    // Check ownership
    const service = await Service.findOne({
      _id: id,
      userId,
    });

    if (!service) {
      return res.status(404).json({
        message: "Service record not found",
      });
    }

    // Allowed fields
    const allowedFields = [
      "serviceType",
      "serviceDate",
      "cost",
      "serviceCenter",
      "notes",
    ];

    const update: any = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        update[field] = req.body[field];
      }
    });

    // Prevent empty update
    if (Object.keys(update).length === 0) {
      return res.status(400).json({
        message: "No valid fields provided",
      });
    }

    // Validate cost if present
    if (update.cost !== undefined && update.cost < 0) {
      return res.status(400).json({
        message: "Cost cannot be negative",
      });
    }

    // Validate date if present
    if (
      update.serviceDate &&
      new Date(update.serviceDate) > new Date()
    ) {
      return res.status(400).json({
        message: "Service date cannot be in the future",
      });
    }

    const updatedService = await Service.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    });

    return res.status(200).json({
      success: true,
      message: "Service updated successfully",
      service: updatedService,
    });

  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

/* =========================
   DELETE SERVICE
========================= */
export const deleteService = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const service = await Service.findOne({
      _id: id,
      userId,
    });

    if (!service) {
      return res.status(404).json({
        message: "Service record not found",
      });
    }

    await service.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Service deleted successfully",
    });

  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};
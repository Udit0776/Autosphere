import { Response } from "express";
import { AuthRequest } from "../types/auth.request.js";
import Vehicle from "../models/vehicle.model.js";
import Document from "../models/document.model.js";

// Create Document
export const createDoc = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const {
      vehicleId,
      documentType,
      documentNumber,
      issueDate,
      expiryDate,
      fileUrl,
    } = req.body;

    // Required fields validation
    if (!vehicleId || !documentType) {
      return res.status(400).json({
        message: "vehicleId and documentType are required",
      });
    }

    // Validate document type
    const allowedTypes = ["RC", "Insurance", "PUC", "Other"];
    if (!allowedTypes.includes(documentType)) {
      return res.status(400).json({
        message: "Invalid document type",
      });
    }

    // Validate dates
    if (issueDate && expiryDate && new Date(issueDate) > new Date(expiryDate)) {
      return res.status(400).json({
        message: "Issue date cannot be after expiry date",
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

    // Create document
    const doc = await Document.create({
      userId,
      vehicleId,
      documentType,
      documentNumber,
      issueDate,
      expiryDate,
      fileUrl,
    });

    return res.status(201).json({
      success: true,
      message: "Document created successfully",
      document: doc,
    });

  } catch (error) {
    console.error("Create document error:", error);
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};
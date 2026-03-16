import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import { AuthRequest } from "../types/auth.request.js";

/* =========================
   PROFILE (PROTECTED)
========================= */
export const profile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;

    const user = await User.findById(userId).select(
      "-password -refreshToken"
    );

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   EDIT PROFILE (PROTECTED)
========================= */
export const editProfile = async (req: AuthRequest, res: Response) => {
  try {
    const allowedFields = ["name", "phone"];
    const updates: any = {};
    const userId = req.user?.id;

    // 1. Filter allowed fields
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    // 2. Validate Phone Number if it exists in the update
    if (updates.phone) {
      // Regex for 10-digit number (adjust based on your country)
      const phoneRegex = /^[6-9]\d{9}$/; 
      
      if (!phoneRegex.test(updates.phone)) {
        return res.status(400).json({ 
          message: "Invalid phone number. Must be a 10-digit number starting with 6-9." 
        });
      }
    }

    const user = await User.findByIdAndUpdate(userId, updates, { new: true });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      message: "Profile updated successfully",
      user,
    });

  } catch (err) {
    return res.status(500).json({ message: "Something went wrong" });
  }
};

/* =========================
   UPLOAD AVATAR (PROTECTED)
========================= */
export const uploadAvatar = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // specific to multer-storage-cloudinary
    // req.file.path contains the cloudinary url
    const profileImage = req.file.path; 

    const user = await User.findByIdAndUpdate(
      userId,
      { profileImage },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      message: "Avatar updated successfully",
      user,
    });
  } catch (error) {
    console.error("Error uploading avatar:", error);
    return res.status(500).json({ message: "Server error during avatar upload" });
  }
};
import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../utils/token.js";
import { AuthRequest } from "../types/auth.request.js";
import { JwtAccessPayload } from "../types/jwt.type.js";

/* =========================
   SIGN UP (USER ONLY)
========================= */
export const signUp = async (req: Request, res: Response) => {
  try {
    const { name, emailId, phone, password } = req.body;

    const user = await User.create({
      name,
      emailId,
      phone,
      password,
      role: "USER",      // 🔐 FORCE USER ROLE
      createdBy: null,   // USER self-registration
    });

    res.status(201).json({
      message: "User registered successfully",
      user,
    });
  } catch (error: any) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      return res.status(409).json({
        message: `${field} already exists`,
      });
    }

    res.status(400).json({ message: error.message });
  }
};


/* =========================
   LOGIN
========================= */
export const login = async (req: Request, res: Response) => {
  try {
    const { emailId, password } = req.body;

    if (!emailId || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const user = await User.findOne({ emailId }).select("+password");
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const accessToken = generateAccessToken(
      user._id.toString(),
      user.role
    );

    const refreshToken = generateRefreshToken(
      user._id.toString(),
      user.role
    );

    // save refresh token
    user.refreshToken = refreshToken;
    await user.save();

    // cookies (browser security)
    res.cookie("access_token", accessToken, {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      maxAge: 15 * 60 * 1000, // 15 min
    });

    res.cookie("refresh_token", refreshToken, {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    // 🔥 RETURN TOKENS ALSO
    return res.status(200).json({
      message: "Login successful",
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        role: user.role,
        emailId: user.emailId,
        name: user.name,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

/* =========================
   REFRESH TOKEN
========================= */
export const refreshAccessToken = async (req: Request, res: Response) => {
  const token = req.cookies.refresh_token;

  if (!token) {
    return res.status(401).json({ message: "Refresh token missing" });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_REFRESH_SECRET!
    ) as JwtAccessPayload;

    const user = await User.findById(decoded.id).select("+refreshToken");

    if (!user || user.refreshToken !== token) {
      return res.status(403).json({ message: "Invalid refresh token" });
    }

    const newAccessToken = generateAccessToken(
      user._id.toString(),
      user.role
    );

    res.cookie("access_token", newAccessToken, {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      maxAge: 15 * 60 * 1000,
    });

    res.status(200).json({
      message: "Access token refreshed",
    });
  } catch {
    res.status(403).json({ message: "Invalid refresh token" });
  }
};

/* =========================
   LOGOUT
========================= */
export const logout = async (req: Request, res: Response) => {
  const token = req.cookies.refresh_token;

  if (token) {
    await User.updateOne(
      { refreshToken: token },
      { $unset: { refreshToken: "" } }
    );
  }

  res.clearCookie("access_token");
  res.clearCookie("refresh_token");

  res.status(200).json({
    message: "Logged out successfully",
  });
};

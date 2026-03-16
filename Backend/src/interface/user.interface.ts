import { Document } from "mongoose";
import { UserRole } from "../types/role.type.js";
import mongoose from "mongoose";

export interface IUser extends Document {
  name: string;
  emailId: string;
  phone?: string;
  password: string;
  role: UserRole;

  profileImage?: string;
  idProofImage?: string;
  createdBy?: mongoose.Types.ObjectId | null;

  freeServicesRemaining: number;
  totalBookings: number;
  queueNumber?: number | null;

  isVerified: boolean;
  isActive: boolean;
  lastLogin?: Date;

  refreshToken?: string;

  // instance method
  comparePassword(password: string): Promise<boolean>;
}
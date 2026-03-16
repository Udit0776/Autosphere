import { NextFunction } from "express";
import mongoose from "mongoose";
import validator from "validator";
import { UserRole } from "../types/role.type.js";
import bcrypt from "bcryptjs";
import { IUser } from "../interface/user.interface.js";

const userSchema = new mongoose.Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [3, "Name must be at least 3 characters"],
      maxlength: [50, "Name cannot exceed 50 characters"],
    },

    emailId: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      validate(value) {
        if (!validator.isEmail(value)) {
          throw new Error("Invalid email address");
        }
      },
    },

    phone: {
      type: String,
      unique: true,
      sparse: true, // allows multiple null values
      match: [/^[6-9]\d{9}$/, "Please enter a valid Indian phone number"],
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false,
      validate(value) {
        if (
          !validator.isStrongPassword(value, {
            minLength: 8,
            minUppercase: 1,
            minLowercase: 1,
            minNumbers: 1,
            minSymbols: 1,
          })
        ) {
          throw new Error(
            "Password must contain uppercase, lowercase, number and special character",
          );
        }
      },
    },

    role: {
      type: String,
      enum: ["USER", "ADMIN", "SERVICE_CENTER", "STAFF", "SUPER_ADMIN"],
      default: "USER",
    },

    profileImage: {
      type: String,
      trim: true,
    },

    idProofImage: {
      type: String,
      trim: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      validate: {
        validator: function (this: any, value) {
          // USER and SUPER_ADMIN don't need createdBy
          if (this.role === "USER" || this.role === "SUPER_ADMIN") {
            return true;
          }

          // All other roles MUST have createdBy
          return Boolean(value);
        },
        message: "createdBy is required for this role",
      },
    },

    freeServicesRemaining: {
      type: Number,
      min: [0, "Free services cannot be negative"],
      default: 0,
    },

    totalBookings: {
      type: Number,
      min: [0, "Total bookings cannot be negative"],
      default: 0,
    },

    queueNumber: {
      type: Number,
      min: [1, "Queue number must be greater than 0"],
      default: null,
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    lastLogin: {
      type: Date,
    },

    refreshToken: {
      type: String,
      select: false,
    },
  },
  { timestamps: true },
);

// 🔐 Hash password before save
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 12);
});

// 🔍 Compare password method (login)
userSchema.methods.comparePassword = async function (
  enteredPassword: string,
): Promise<boolean> {
  return await bcrypt.compare(enteredPassword, this.password);
};

// 🚫 Remove sensitive fields from response
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.__v;
  return obj;
};

// 📈 Indexes for performance
userSchema.index({ emailId: 1 });
userSchema.index({ phone: 1 });
userSchema.index({ role: 1 });
userSchema.index({ isActive: 1 });

const User = mongoose.model<IUser>("User", userSchema);
export default User;

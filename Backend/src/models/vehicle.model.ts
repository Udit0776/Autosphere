import mongoose from "mongoose";

const vehicleSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    brand: {
      type: String,
      required: [true, "Vehicle brand is required"],
      trim: true,
      minlength: [2, "Brand must be at least 2 characters"],
    },

    model: {
      type: String,
      required: [true, "Vehicle model is required"],
      trim: true,
    },

    // registrationNumber: {
    //   type: String,
    //   required: [true, "Registration number is required"],
    //   unique: true,
    //   uppercase: true,
    //   trim: true,
    // },

    registrationNumber: {
      type: String,
      required: true,
      unique: true,
      match: [
        /(^[A-Z]{2}[0-9]{1,2}[A-Z]{1,3}[0-9]{4}$)|(^[0-9]{2}\s?BH\s?[0-9]{4}\s?[A-Z]{2}$)/,
        "Invalid vehicle registration number format",
      ],
    },

    fuelType: {
      type: String,
      required: true,
      enum: ["PETROL", "DIESEL", "EV", "CNG"],
    },

    year: {
      type: Number,
      required: true,
      min: [1990, "Year must be valid"],
      max: [new Date().getFullYear(), "Year cannot be future"],
    },

    vehicleType: {
      type: String,
      required: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

const Vehicle = mongoose.model("Vehicle", vehicleSchema);
export default Vehicle;

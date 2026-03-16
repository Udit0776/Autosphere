import mongoose from "mongoose";

const vehicleDocumentSchema = new mongoose.Schema(
  {
    vehicleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle",
      required: true,
      index: true,
    },

    documentType: {
      type: String,
      required: true,
      enum: ["RC", "INSURANCE", "PUC"],
    },

    fileUrl: {
      type: String,
      required: true,
    },

    publicId: {
      type: String,
      required: true,
    },

    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    verifiedAt: {
      type: Date,
    },

    remarks: {
      type: String,
    },
  },
  { timestamps: true }
);

export default mongoose.model("VehicleDocument", vehicleDocumentSchema);

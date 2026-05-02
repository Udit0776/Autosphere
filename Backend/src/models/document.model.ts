import mongoose, { Schema, Document as MongooseDocument } from "mongoose";

interface IDocument extends MongooseDocument {
  userId: mongoose.Types.ObjectId;
  vehicleId: mongoose.Types.ObjectId;
  documentType: "RC" | "Insurance" | "PUC" | "Other";
  documentNumber?: string;
  issueDate?: Date;
  expiryDate?: Date;
  fileUrl?: string;
}

const documentSchema = new Schema<IDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    vehicleId: {
      type: Schema.Types.ObjectId,
      ref: "Vehicle",
      required: true,
    },
    documentType: {
      type: String,
      enum: ["RC", "Insurance", "PUC", "Other"],
      required: true,
    },
    documentNumber: {
      type: String,
      trim: true,
    },
    issueDate: {
      type: Date,
    },
    expiryDate: {
      type: Date,
      validate: {
        validator: function (this: any, value: Date) {
          if (!this.issueDate) return true;
          return value > this.issueDate;
        },
        message: "Expiry date must be after issue date",
      },
    },
    fileUrl: {
      type: String,
    },
  },
  { timestamps: true }
);

// Indexes
documentSchema.index({ userId: 1 });
documentSchema.index({ vehicleId: 1 });
documentSchema.index({ expiryDate: 1 });

// Pre hook
documentSchema.pre("save", function (this: IDocument, next: any) {
  if (
    ["Insurance", "PUC"].includes(this.documentType) &&
    !this.expiryDate
  ) {
    return next(new Error("Expiry date is required for this document type"));
  }
  next();
});

export default mongoose.model<IDocument>("Document", documentSchema);
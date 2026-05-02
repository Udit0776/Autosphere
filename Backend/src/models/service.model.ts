import mongoose, { Mongoose } from "mongoose";
import User from "./user.model.js";
import Vehicle from "./vehicle.model.js";

const serviceSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    vehicleId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Vehicle",
        required: true,
    },
    serviceType: {
        type: String,
        required: true,
    },
    serviceDate: {
        type: Date,
        required: true,
    },
    cost: {
        type: Number,
        required: true,
    },
    serviceCenter: {
        type: String,
    },
    notes: {
        type: String,
    }
},
    { timestamps: true }
)

export default mongoose.model("Service", serviceSchema);


import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../config/cloudinary.js";

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    // 1. Determine the subfolder (defaults to 'general' if not specified)
    // You can pass this in your frontend request via a custom header 'x-folder-type'
    const subFolder = req.headers['x-folder-type'] || 'general';

    return {
      folder: `autosphere/${subFolder}`, // This creates the nesting
      resource_type: "auto",
      allowed_formats: ["jpg", "jpeg", "png", "pdf"]
    };
  }
});

const upload = multer({ storage });

export default upload;
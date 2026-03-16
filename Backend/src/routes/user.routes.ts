import { Router } from "express";
import { isAuthenticated } from "../middlewares/auth.middleware.js";
import { editProfile, profile, uploadAvatar } from "../controllers/user.controller.js";
import upload from "../middlewares/upload.middleware.js";

const userRouter = Router();

/* -------- PROFILE (PROTECTED) -------- */
userRouter.get("/me", isAuthenticated, profile);

/* -------- EDIT PROFILE (PROTECTED) -------- */
userRouter.patch("/me", isAuthenticated, editProfile);

/* -------- UPLOAD AVATAR (PROTECTED) -------- */
userRouter.patch("/avatar", isAuthenticated, upload.single("avatar"), uploadAvatar);

export default userRouter;
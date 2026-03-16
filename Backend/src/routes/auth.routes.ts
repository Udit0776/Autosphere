import { Router } from "express";
import { login, logout, refreshAccessToken, signUp } from "../controllers/auth.controller.js";
import { isAuthenticated } from "../middlewares/auth.middleware.js";

const authRouter = Router();

/* -------- SIGN UP -------- */
authRouter.post("/signup", signUp);

/* -------- LOGIN -------- */
authRouter.post("/login", login);

/* -------- LOGOUT (PROCTECTED) -------- */
authRouter.post("/logout", isAuthenticated, logout);

/* -------- REFRESH TOKEN (PROTECTED) -------- */
authRouter.post("/refreshToken", isAuthenticated, refreshAccessToken);

export default authRouter;
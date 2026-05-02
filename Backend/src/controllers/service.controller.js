import { response } from "express";
import { AuthRequest } from "../types/auth.request.js";

// Create Service
export const createService = async(req: AuthRequest, res: Response) => 
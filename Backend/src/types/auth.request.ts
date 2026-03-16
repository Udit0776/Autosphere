import { Request } from "express";
import { UserRole } from "./role.type.js";

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: UserRole;
  };
  cookies: {
    access_token?: string;
    refresh_token?: string;
  };
}

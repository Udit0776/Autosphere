import { UserRole } from "../types/role.type.js";

export interface JwtPayloadData {
  id: string;
  role: UserRole;
}

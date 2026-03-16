import { UserRole } from "./role.type.js";

export interface JwtAccessPayload {
  id: string;
  role: UserRole;
}

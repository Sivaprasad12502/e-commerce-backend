import type { UserRole } from "../../common/constants/roles.js";

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
}

export interface AuthResponse {
  user: AuthenticatedUser;
  accessToken: string;
  refreshToken:string;
}
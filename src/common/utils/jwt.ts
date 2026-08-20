import jwt from "jsonwebtoken";
import type { StringValue } from "ms";
import { env } from "../../config/env.js";
import type { UserRole } from "../constants/roles.js";

export interface AccessTokenPayload {
  sub: string;
  role: UserRole;
}
interface RefreshTokenPayload {
  userId: string;
  tokenVersion: number;
}

export function generateAccessToken(
  userId: string,
  role: UserRole
): string {
  return jwt.sign(
    {
      sub: userId,
      role,
    } satisfies AccessTokenPayload,
    env.JWT_SECRET,
    {
      expiresIn: env.JWT_EXPIRES_IN,
    } as jwt.SignOptions
  );
}

export function verifyAccessToken(
  token: string
): AccessTokenPayload {
  return jwt.verify(
    token,
    env.JWT_SECRET
  ) as AccessTokenPayload;
}

export function generateRefreshToken(
  userId: string,

): string {
  return jwt.sign(
    {
      userId,
      
    },
    env.JWT_REFRESH_SECRET,
    {
      expiresIn:
       env.JWT_REFRESH_EXPIRES_IN as StringValue,
    }
  );
}
export function verifyRefreshToken(
  token: string
): RefreshTokenPayload {
  return jwt.verify(
    token,
    env.JWT_REFRESH_SECRET
  ) as RefreshTokenPayload;
}
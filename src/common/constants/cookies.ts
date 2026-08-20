import { CookieOptions } from "express";

export const REFRESH_TOKEN_COOKIE = "refreshToken";

export const refreshTokenCookieOptions:CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite:
    process.env.NODE_ENV === "production"
      ? "strict"
      : "lax",
  path: "/api/auth",
};